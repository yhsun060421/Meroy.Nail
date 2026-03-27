// cloudfunctions/memberFunctions/index.js
// 会员管理云函数

const cloud = require('wx-server-sdk');
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const _ = db.command;

/**
 * 验证用户是否为管理员
 */
async function checkAdmin(db, openid) {
  if (!openid) {
    return false;
  }

  try {
    const userRes = await db.collection('users').where({ openid }).get();
    if (userRes.data.length === 0) {
      return false;
    }
    return Boolean(userRes.data[0].isAdmin);
  } catch (error) {
    return false;
  }
}

/**
 * 获取会员类型列表
 */
const getMembershipTypes = async () => {
  try {
    const res = await db.collection('membership_types')
      .orderBy('order', 'asc')
      .get();

    return { success: true, data: res.data };
  } catch (error) {
    return { success: false, errMsg: '获取会员类型失败: ' + error.message };
  }
};

/**
 * 获取用户会员状态（用于"我的"页面展示）
 */
const getUserMembershipStatus = async (openid) => {
  if (!openid) {
    return { success: false, errMsg: 'openid 不能为空' };
  }

  try {
    console.log('[getUserMembershipStatus] 开始处理, openid:', openid);

    const userRes = await db.collection('users')
      .where({ openid })
      .get();

    if (userRes.data.length === 0) {
      console.log('[getUserMembershipStatus] 用户不存在');
      return { success: true, data: { hasMembership: false } };
    }

    const user = userRes.data[0];
    const membershipType = user.membershipType || 'none';
    const membershipEndTime = user.membershipEndTime;
    const remainingManicureCount = user.remainingManicureCount || 0;

    console.log('[getUserMembershipStatus] 用户数据:', {
      membershipType,
      membershipEndTime,
      remainingManicureCount
    });

    if (membershipType === 'none' || !membershipType || membershipType === '') {
      console.log('[getUserMembershipStatus] 无会员类型');
      return { success: true, data: { hasMembership: false } };
    }

    let isExpired = false;
    if (membershipEndTime) {
      const now = new Date();
      let endTime;
      if (typeof membershipEndTime === 'string') {
        const dateParts = membershipEndTime.split(/[-/]/);
        if (dateParts.length >= 3) {
          endTime = new Date(
            parseInt(dateParts[0]),
            parseInt(dateParts[1]) - 1,
            parseInt(dateParts[2])
          );
        } else {
          endTime = new Date(membershipEndTime);
        }
      } else {
        endTime = new Date(membershipEndTime);
      }

      console.log('[getUserMembershipStatus] 日期比较:', {
        now: now.toISOString(),
        endTime: endTime.toISOString(),
        isExpired: now > endTime
      });

      isExpired = now > endTime;
    } else {
      console.log('[getUserMembershipStatus] 无到期时间');
      isExpired = true;
    }

    if (isExpired) {
      console.log('[getUserMembershipStatus] 会员已过期，更新状态');
      await db.collection('users')
        .doc(user._id)
        .update({
          data: {
            membershipType: 'none',
            membershipEndTime: null,
            remainingManicureCount: 0,
            updatedAt: new Date().toLocaleString()
          }
        });

      return { success: true, data: { hasMembership: false } };
    }

    console.log('[getUserMembershipStatus] 查询会员类型, type:', membershipType);
    const typeRes = await db.collection('membership_types')
      .where({
        $or: [
          { type: membershipType },
          { typeId: membershipType }
        ]
      })
      .get();

    console.log('[getUserMembershipStatus] 会员类型查询结果:', typeRes.data);

    let typeName = '会员';
    let color = '#FF69B4';

    if (typeRes.data.length > 0) {
      typeName = typeRes.data[0].name || typeName;
      color = typeRes.data[0].color || color;
    }

    let formattedEndTime = membershipEndTime;
    if (membershipEndTime) {
      let endTimeDate;
      if (typeof membershipEndTime === 'string') {
        const dateParts = membershipEndTime.split(/[-/]/);
        if (dateParts.length >= 3) {
          endTimeDate = new Date(
            parseInt(dateParts[0]),
            parseInt(dateParts[1]) - 1,
            parseInt(dateParts[2])
          );
        } else {
          endTimeDate = new Date(membershipEndTime);
        }
      } else {
        endTimeDate = new Date(membershipEndTime);
      }

      if (!isNaN(endTimeDate.getTime())) {
        formattedEndTime = `${endTimeDate.getFullYear()}-${String(endTimeDate.getMonth() + 1).padStart(2, '0')}-${String(endTimeDate.getDate()).padStart(2, '0')}`;
      }
    }

    const result = {
      success: true,
      data: {
        hasMembership: true,
        membershipInfo: {
          typeName,
          color,
          endTime: formattedEndTime,
          remainingManicureCount
        }
      }
    };

    console.log('[getUserMembershipStatus] 返回结果:', result);
    return result;
  } catch (error) {
    console.error('[getUserMembershipStatus] 错误:', error);
    return { success: false, errMsg: '获取会员状态失败: ' + error.message };
  }
};

/**
 * 获取所有用户（管理员）
 */
const getAllUsers = async (operatorOpenid, options = {}) => {
  const isAdmin = await checkAdmin(db, operatorOpenid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可查看用户列表' };
  }

  try {
    const { page = 1, pageSize = 20, keyword = '' } = options;

    // 先获取所有会员类型，构建映射表
    const membershipTypesRes = await db.collection('membership_types').get();
    const membershipTypeMap = {};
    membershipTypesRes.data.forEach(type => {
      membershipTypeMap[type.type] = type.name;
      if (type.typeId) {
        membershipTypeMap[type.typeId] = type.name;
      }
    });
    console.log('[getAllUsers] 会员类型映射表:', membershipTypeMap);

    let query = db.collection('users');

    if (keyword) {
      query = query.where({
        nickName: db.RegExp({
          regexp: keyword,
          options: 'i'
        })
      });
    }

    const skip = (page - 1) * pageSize;
    const res = await query
      .orderBy('createdAt', 'desc')
      .skip(skip)
      .limit(pageSize)
      .get();

    const countRes = await query.count();
    const total = countRes.total;

    const list = res.data.map(user => {
      const membershipType = user.membershipType || 'none';
      const membershipTypeName = membershipType === 'none' ? '非会员' : (membershipTypeMap[membershipType] || '非会员');
      return {
        ...user,
        membershipType: membershipType,
        membershipTypeName: membershipTypeName,
        userInfo: {
          nickName: user.nickName || '未知用户',
          avatarUrl: user.avatarUrl || ''
        }
      };
    });

    return { success: true, data: { list, total } };
  } catch (error) {
    return { success: false, errMsg: '获取用户列表失败: ' + error.message };
  }
};

/**
 * 更新用户信息（管理员）
 */
const updateUserInfo = async (openid, data, operatorOpenid) => {
  const isAdmin = await checkAdmin(db, operatorOpenid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可更新用户信息' };
  }

  if (!openid) {
    return { success: false, errMsg: 'openid 不能为空' };
  }

  try {
    const userRes = await db.collection('users').where({ openid }).get();

    if (userRes.data.length === 0) {
      return { success: false, errMsg: '用户不存在' };
    }

    const dataToUpdate = {
      ...data,
      updatedAt: new Date().toLocaleString()
    };

    await db.collection('users')
      .doc(userRes.data[0]._id)
      .update({ data: dataToUpdate });

    return { success: true };
  } catch (error) {
    return { success: false, errMsg: '更新失败: ' + error.message };
  }
};

/**
 * 获取用户会员信息
 */
const getUserMembership = async (openid) => {
  if (!openid) {
    return { success: false, errMsg: 'openid 不能为空' };
  }

  try {
    const userRes = await db.collection('users').where({ openid }).get();

    if (userRes.data.length === 0) {
      return { success: false, errMsg: '用户不存在' };
    }

    const user = userRes.data[0];
    return {
      success: true,
      data: {
        membershipType: user.membershipType || 'none',
        membershipEndTime: user.membershipEndTime || null,
        remainingManicureCount: user.remainingManicureCount || 0
      }
    };
  } catch (error) {
    return { success: false, errMsg: '获取会员信息失败: ' + error.message };
  }
};

/**
 * 创建会员
 */
const createMembership = async (openid, membershipType, operatorOpenid) => {
  if (!openid) {
    return { success: false, errMsg: 'openid 不能为空' };
  }

  try {
    const typeRes = await db.collection('membership_types')
      .where({
        $or: [
          { type: membershipType },
          { typeId: membershipType }
        ]
      })
      .get();

    if (typeRes.data.length === 0) {
      return { success: false, errMsg: '会员类型不存在' };
    }

    const typeInfo = typeRes.data[0];
    const now = new Date();
    let endTime = new Date();

    if (typeInfo.period === 'month' || typeInfo.period === '月') {
      endTime.setMonth(endTime.getMonth() + 1);
    } else if (typeInfo.period === 'year' || typeInfo.period === '年') {
      endTime.setFullYear(endTime.getFullYear() + 1);
    } else {
      endTime.setMonth(endTime.getMonth() + 1);
    }

    const userRes = await db.collection('users').where({ openid }).get();
    if (userRes.data.length === 0) {
      return { success: false, errMsg: '用户不存在' };
    }

    await db.collection('users')
      .doc(userRes.data[0]._id)
      .update({
        data: {
          membershipType: membershipType,
          membershipEndTime: endTime.toISOString().split('T')[0],
          remainingManicureCount: typeInfo.monthlyManicureCount || 0,
          updatedAt: now.toLocaleString()
        }
      });

    return {
      success: true,
      data: {
        membershipType,
        membershipEndTime: endTime.toISOString().split('T')[0],
        remainingManicureCount: typeInfo.monthlyManicureCount || 0
      }
    };
  } catch (error) {
    return { success: false, errMsg: '创建会员失败: ' + error.message };
  }
};

/**
 * 更新会员类型
 */
const updateMembershipType = async (typeData, operatorOpenid) => {
  const isAdmin = await checkAdmin(db, operatorOpenid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可更新会员类型' };
  }

  try {
    const { type, typeId } = typeData;
    const id = type || typeId;

    if (!id) {
      return { success: false, errMsg: '类型ID不能为空' };
    }

    // 检查是否存在
    const existingRes = await db.collection('membership_types')
      .where({
        $or: [
          { type: id },
          { typeId: id }
        ]
      })
      .get();

    if (existingRes.data.length > 0) {
      // 更新现有类型
      const docId = existingRes.data[0]._id;
      if (!docId) {
        return { success: false, errMsg: '文档ID不存在' };
      }
      
      // 移除可能导致问题的字段
      const { _id, createdAt, ...updateData } = typeData;
      
      await db.collection('membership_types')
        .doc(docId)
        .update({
          data: {
            ...updateData,
            updatedAt: new Date().toLocaleString()
          }
        });
    } else {
      // 创建新类型
      // 移除可能导致问题的字段
      const { _id, createdAt, updatedAt, ...addData } = typeData;
      
      await db.collection('membership_types').add({
        ...addData,
        createdAt: new Date().toLocaleString(),
        updatedAt: new Date().toLocaleString(),
        order: 999 // 默认排序
      });
    }

    return { success: true };
  } catch (error) {
    console.error('更新会员类型错误:', error);
    return { success: false, errMsg: '更新会员类型失败: ' + error.message };
  }
};

/**
 * 删除会员类型
 */
const deleteMembershipType = async (typeId, operatorOpenid) => {
  const isAdmin = await checkAdmin(db, operatorOpenid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可删除会员类型' };
  }

  try {
    if (!typeId) {
      return { success: false, errMsg: '类型ID不能为空' };
    }

    // 不能删除默认类型
    if (typeId === 'none') {
      return { success: false, errMsg: '默认类型不可删除' };
    }

    // 检查是否存在
    const existingRes = await db.collection('membership_types')
      .where({
        $or: [
          { type: typeId },
          { typeId: typeId }
        ]
      })
      .get();

    if (existingRes.data.length === 0) {
      return { success: false, errMsg: '会员类型不存在' };
    }

    // 删除类型
    await db.collection('membership_types')
      .doc(existingRes.data[0]._id)
      .remove();

    return { success: true };
  } catch (error) {
    return { success: false, errMsg: '删除会员类型失败: ' + error.message };
  }
};

// 云函数入口
exports.main = async (event, context) => {
  const { type, openid, data, operatorOpenid, options } = event;

  try {
    switch (type) {
      case 'getMembershipTypes':
        return await getMembershipTypes();

      case 'getUserMembership':
        return await getUserMembership(openid);

      case 'getUserMembershipStatus':
        return await getUserMembershipStatus(openid);

      case 'createMembership':
        return await createMembership(openid, data.membershipType, operatorOpenid);

      case 'getAllUsers':
        return await getAllUsers(operatorOpenid, options);

      case 'updateUserInfo':
        return await updateUserInfo(openid, data, operatorOpenid);

      case 'updateMembershipType':
        return await updateMembershipType(data.typeData, operatorOpenid);

      case 'deleteMembershipType':
        return await deleteMembershipType(data.typeId, operatorOpenid);

      default:
        return { success: false, errMsg: '未知操作类型' };
    }
  } catch (error) {
    return { success: false, errMsg: error.message };
  }
};
