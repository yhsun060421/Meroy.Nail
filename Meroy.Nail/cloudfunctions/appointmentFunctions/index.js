// cloudfunctions/appointmentFunctions/index.js
// 预约管理云函数

const cloud = require('wx-server-sdk');
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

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
 * 验证手机号格式
 */
function validatePhone(phone) {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
}

/**
 * 验证姓名长度
 */
function validateName(name, minLen = 2, maxLen = 20) {
  if (!name || typeof name !== 'string') {
    return false;
  }
  const len = name.trim().length;
  return len >= minLen && len <= maxLen;
}

/**
 * 验证备注长度
 */
function validateRemark(remark, maxLen = 200) {
  if (!remark) {
    return true;
  }
  if (typeof remark !== 'string') {
    return false;
  }
  return remark.length <= maxLen;
}

// 创建预约
const createAppointment = async (data) => {
  const { date, storeId = 'default', timeSlot, customerPhone, customerRemark, userInfo } = data;

  console.log('[云函数 DEBUG] createAppointment 被调用');
  console.log('[云函数 DEBUG] 接收到的数据:', { date, storeId, timeSlot, customerPhone });
  
  // 从 userInfo.nickName 获取用户昵称作为客户姓名
  const customerName = userInfo?.nickName || '用户';
  const userOpenid = userInfo?.openid;
  console.log('[云函数 DEBUG] 使用用户昵称作为姓名:', customerName);
  
  // 输入验证 - 移除姓名验证，因为昵称已自动获取
  if (!customerPhone || !validatePhone(customerPhone)) {
    return { success: false, errMsg: '请输入正确的手机号码' };
  }

  if (customerRemark && !validateRemark(customerRemark, 200)) {
    return { success: false, errMsg: '备注不能超过200个字符' };
  }

  // 获取用户会员信息
  let membershipType = 'none';
  if (userOpenid) {
    const userRes = await db.collection('users').where({ openid: userOpenid }).get();
    if (userRes.data.length > 0 && userRes.data[0].membershipType) {
      membershipType = userRes.data[0].membershipType;
    }
  }

  // 获取该日期、该门店的最大预约人数设置
  console.log('[云函数 DEBUG] 查询可用日期，条件:', { date, storeId });
  
  const dateRes = await db.collection('availableDates')
    .where({ date, storeId })
    .get();

  console.log('[云函数 DEBUG] 查询结果:', dateRes.data);
  console.log('[云函数 DEBUG] 查询结果数量:', dateRes.data.length);

  if (dateRes.data.length === 0) {
    console.error('[云函数 DEBUG] 未找到可用日期，查询条件为:', { date, storeId });
    return { success: false, errMsg: '该日期未开放预约' };
  }

  const maxCount = dateRes.data[0].maxCount;
  console.log('[云函数 DEBUG] 最大预约人数:', maxCount);

  // 统计该日期、该门店已有的预约数量
  const countRes = await db.collection('appointments')
    .where({
      date: date,
      storeId: storeId,
      status: db.command.neq('cancelled')
    })
    .count();

  console.log('[云函数 DEBUG] 当前预约数量:', countRes.total);

  // 检查是否超过最大限制
  if (countRes.total >= maxCount) {
    return { success: false, errMsg: '预约人数已满' };
  }

  // 创建预约
  const result = await db.collection('appointments').add({
    data: {
      date,
      storeId,
      timeSlot,
      customerName: customerName,
      customerPhone,
      customerRemark: customerRemark ? customerRemark.trim() : '',
      userInfo,
      membershipType,
      status: 'pending',
      createdAt: new Date().toLocaleString()
    }
  });

  console.log('[云函数 DEBUG] 预约创建成功，ID:', result._id);
  return { success: true, data: { id: result._id } };
};

// 获取用户自己的预约
const getMyAppointments = async (openid) => {
  const res = await db.collection('appointments')
    .where({
      'userInfo.openid': openid
    })
    .orderBy('createdAt', 'desc')
    .get();

  return { success: true, data: res.data };
};

// 获取所有预约（管理后台用）
const getAllAppointments = async (storeId, openid) => {
  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可查看所有预约' };
  }

  let query = db.collection('appointments').orderBy('createdAt', 'desc');

  if (storeId) {
    query = query.where({ storeId });
  }

  const res = await query.get();

  // 获取所有预约用户的会员信息
  const appointments = res.data;
  const userOpenids = [...new Set(appointments.map(apt => apt.userInfo?.openid).filter(Boolean))];

  // 批量查询用户信息
  let userMap = {};
  if (userOpenids.length > 0) {
    const usersRes = await db.collection('users')
      .where({
        openid: db.command.in(userOpenids)
      })
      .get();

    usersRes.data.forEach(user => {
      userMap[user.openid] = user;
    });
  }

  // 关联会员信息到预约
  const membershipTypeNames = {
    'none': '非会员',
    'monthly': '月会员',
    'monthly_super': '月超级会员',
    'yearly': '年会员',
    'yearly_super': '年超级会员'
  };

  const enrichedAppointments = appointments.map(apt => {
    const userOpenid = apt.userInfo?.openid;
    const user = userMap[userOpenid] || {};
    const membershipType = user.membershipType || 'none';
    return {
      ...apt,
      membershipType: membershipType,
      membershipTypeName: membershipTypeNames[membershipType] || '非会员',
      membershipEndTime: user.membershipEndTime || null,
      remainingManicureCount: user.remainingManicureCount || 0
    };
  });

  return { success: true, data: enrichedAppointments };
};

// 更新预约状态
const updateAppointmentStatus = async (data, openid) => {
  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可更新预约状态' };
  }

  const { id, status } = data;

  // 获取预约信息
  const appointmentRes = await db.collection('appointments').doc(id).get();
  if (!appointmentRes.data) {
    return { success: false, errMsg: '预约不存在' };
  }

  const appointment = appointmentRes.data;
  const previousStatus = appointment.status;

  // 更新预约状态
  await db.collection('appointments')
    .doc(id)
    .update({
      data: { 
        status,
        updatedAt: new Date().toLocaleString()
      }
    });

  // 如果是确认预约，且之前不是已确认状态，则扣减会员美甲次数
  if (status === 'confirmed' && previousStatus !== 'confirmed') {
    const userOpenid = appointment.userInfo?.openid;
    if (userOpenid) {
      // 查询用户信息
      const userRes = await db.collection('users').where({ openid: userOpenid }).get();
      if (userRes.data.length > 0) {
        const user = userRes.data[0];
        // 只有会员才扣减次数
        if (user.membershipType && user.membershipType !== 'none' && user.remainingManicureCount > 0) {
          await db.collection('users')
            .doc(user._id)
            .update({
              data: {
                remainingManicureCount: db.command.inc(-1),
                updatedAt: new Date().toLocaleString()
              }
            });
          console.log('[预约确认] 扣减用户美甲次数, openid:', userOpenid);
        }
      }
    }
  }

  return { success: true };
};

// 删除预约
const deleteAppointment = async (id, openid) => {
  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可删除预约' };
  }

  await db.collection('appointments')
    .doc(id)
    .remove();

  return { success: true };
};

// 用户申请取消预约（已确认状态）
const requestCancelAppointment = async (appointmentId, openid) => {
  console.log('[云函数] requestCancelAppointment 被调用');
  console.log('[云函数] appointmentId:', appointmentId);
  console.log('[云函数] openid:', openid);
  console.log('[云函数] openid 类型:', typeof openid);
  
  if (!openid) {
    console.error('[云函数] openid 为空，无法验证权限');
    return { success: false, errMsg: '用户身份验证失败' };
  }
  
  // 验证预约是否属于该用户
  const appointmentRes = await db.collection('appointments')
    .doc(appointmentId)
    .get();
  
  console.log('[云函数] 查询到的预约:', JSON.stringify(appointmentRes.data));
  
  if (!appointmentRes.data) {
    return { success: false, errMsg: '预约不存在' };
  }
  
  const appointmentOpenid = appointmentRes.data.userInfo?.openid;
  console.log('[云函数] 预约的 openid:', appointmentOpenid);
  console.log('[云函数] 当前用户的 openid:', openid);
  console.log('[云函数] openid 比较:', appointmentOpenid, '===', openid, '=', appointmentOpenid === openid);
  
  if (appointmentOpenid !== openid) {
    console.error('[云函数] 权限验证失败！预约不属于当前用户');
    return { success: false, errMsg: '无权操作此预约' };
  }
  
  if (appointmentRes.data.status !== 'confirmed') {
    return { success: false, errMsg: '只有已确认的预约才能申请取消' };
  }
  
  // 更新状态为已申请取消
  await db.collection('appointments')
    .doc(appointmentId)
    .update({
      data: { 
        status: 'cancel_requested',
        cancelRequestedAt: new Date().toLocaleString()
      }
    });
  
  console.log('[云函数] 预约取消申请已提交, ID:', appointmentId);
  return { success: true };
};

// 用户直接取消预约（待确认状态）
const cancelMyAppointment = async (appointmentId, openid) => {
  console.log('[云函数] cancelMyAppointment 被调用');
  console.log('[云函数] appointmentId:', appointmentId);
  console.log('[云函数] openid:', openid);
  console.log('[云函数] openid 类型:', typeof openid);
  
  if (!openid) {
    console.error('[云函数] openid 为空，无法验证权限');
    return { success: false, errMsg: '用户身份验证失败' };
  }
  
  // 验证预约是否属于该用户
  const appointmentRes = await db.collection('appointments')
    .doc(appointmentId)
    .get();
  
  console.log('[云函数] 查询到的预约:', JSON.stringify(appointmentRes.data));
  
  if (!appointmentRes.data) {
    return { success: false, errMsg: '预约不存在' };
  }
  
  const appointmentOpenid = appointmentRes.data.userInfo?.openid;
  console.log('[云函数] 预约的 openid:', appointmentOpenid);
  console.log('[云函数] 当前用户的 openid:', openid);
  console.log('[云函数] openid 比较:', appointmentOpenid, '===', openid, '=', appointmentOpenid === openid);
  
  if (appointmentOpenid !== openid) {
    console.error('[云函数] 权限验证失败！预约不属于当前用户');
    return { success: false, errMsg: '无权操作此预约' };
  }
  
  if (appointmentRes.data.status !== 'pending') {
    return { success: false, errMsg: '只有待确认的预约才能直接取消' };
  }
  
  // 更新状态为已取消
  await db.collection('appointments')
    .doc(appointmentId)
    .update({
      data: { 
        status: 'cancelled',
        cancelledAt: new Date().toLocaleString()
      }
    });
  
  console.log('[云函数] 预约已取消, ID:', appointmentId);
  return { success: true };
};

// 用户删除已取消的预约记录
const deleteMyAppointment = async (appointmentId, openid) => {
  console.log('[云函数] deleteMyAppointment 被调用');
  console.log('[云函数] appointmentId:', appointmentId);
  console.log('[云函数] openid:', openid);
  console.log('[云函数] openid 类型:', typeof openid);
  
  if (!openid) {
    console.error('[云函数] openid 为空，无法验证权限');
    return { success: false, errMsg: '用户身份验证失败' };
  }
  
  // 验证预约是否属于该用户
  const appointmentRes = await db.collection('appointments')
    .doc(appointmentId)
    .get();
  
  console.log('[云函数] 查询到的预约:', JSON.stringify(appointmentRes.data));
  
  if (!appointmentRes.data) {
    return { success: false, errMsg: '预约不存在' };
  }
  
  const appointmentOpenid = appointmentRes.data.userInfo?.openid;
  console.log('[云函数] 预约的 openid:', appointmentOpenid);
  console.log('[云函数] 当前用户的 openid:', openid);
  console.log('[云函数] openid 比较:', appointmentOpenid, '===', openid, '=', appointmentOpenid === openid);
  
  if (appointmentOpenid !== openid) {
    console.error('[云函数] 权限验证失败！预约不属于当前用户');
    return { success: false, errMsg: '无权操作此预约' };
  }
  
  if (appointmentRes.data.status !== 'cancelled') {
    return { success: false, errMsg: '只能删除已取消的预约记录' };
  }
  
  // 删除预约记录
  await db.collection('appointments')
    .doc(appointmentId)
    .remove();
  
  console.log('[云函数] 预约记录已删除, ID:', appointmentId);
  return { success: true };
};

// 管理员处理取消申请
const handleCancelRequest = async (data, openid) => {
  const { id, approve } = data;
  console.log('[云函数] handleCancelRequest 被调用, id:', id, 'approve:', approve, 'openid:', openid);
  
  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可处理取消申请' };
  }
  
  // 验证预约状态
  const appointmentRes = await db.collection('appointments')
    .doc(id)
    .get();
  
  if (!appointmentRes.data) {
    return { success: false, errMsg: '预约不存在' };
  }
  
  const appointment = appointmentRes.data;
  
  if (appointment.status !== 'cancel_requested') {
    return { success: false, errMsg: '该预约没有待处理的取消申请' };
  }
  
  if (approve) {
    // 同意取消：状态变为已取消
    await db.collection('appointments')
      .doc(id)
      .update({
        data: { 
          status: 'cancelled',
          cancelledAt: new Date().toLocaleString(),
          cancelApprovedBy: openid,
          cancelApprovedAt: new Date().toLocaleString()
        }
      });
    console.log('[云函数] 取消申请已同意, ID:', id);

    // 加回会员美甲次数
    const userOpenid = appointment.userInfo?.openid;
    if (userOpenid) {
      const userRes = await db.collection('users').where({ openid: userOpenid }).get();
      if (userRes.data.length > 0) {
        const user = userRes.data[0];
        // 只有会员才加回次数
        if (user.membershipType && user.membershipType !== 'none') {
          await db.collection('users')
            .doc(user._id)
            .update({
              data: {
                remainingManicureCount: db.command.inc(1),
                updatedAt: new Date().toLocaleString()
              }
            });
          console.log('[取消申请同意] 加回用户美甲次数, openid:', userOpenid);
        }
      }
    }
  } else {
    // 拒绝取消：状态恢复为已确认
    await db.collection('appointments')
      .doc(id)
      .update({
        data: { 
          status: 'confirmed',
          cancelRejectedBy: openid,
          cancelRejectedAt: new Date().toLocaleString()
        }
      });
    console.log('[云函数] 取消申请已拒绝, ID:', id);
  }
  
  return { success: true };
};

// 获取未处理预约数量
const getPendingAppointmentsCount = async (storeId) => {
  let query = db.collection('appointments').where({ status: 'pending' });

  if (storeId) {
    query = query.where({ storeId });
  }

  const res = await query.count();

  return { success: true, data: res.total };
};

// 获取待处理操作数量（待确认 + 取消申请）
const getPendingActionsCount = async (storeId) => {
  console.log('[云函数] getPendingActionsCount 被调用, storeId:', storeId);
  
  try {
    // 统计待确认的预约
    let pendingQuery = db.collection('appointments').where({ status: 'pending' });
    if (storeId) {
      pendingQuery = pendingQuery.where({ storeId });
    }
    const pendingRes = await pendingQuery.count();
    const pendingCount = pendingRes.total;
    
    // 统计取消申请中的预约
    let cancelRequestedQuery = db.collection('appointments').where({ status: 'cancel_requested' });
    if (storeId) {
      cancelRequestedQuery = cancelRequestedQuery.where({ storeId });
    }
    const cancelRequestedRes = await cancelRequestedQuery.count();
    const cancelRequestedCount = cancelRequestedRes.total;
    
    const totalCount = pendingCount + cancelRequestedCount;
    
    console.log('[云函数] getPendingActionsCount - pending:', pendingCount, 'cancelRequested:', cancelRequestedCount, 'total:', totalCount);
    
    return {
      success: true,
      data: {
        pendingCount: pendingCount,
        cancelRequestedCount: cancelRequestedCount,
        totalCount: totalCount
      }
    };
  } catch (error) {
    console.error('[云函数] getPendingActionsCount 失败:', error);
    return {
      success: false,
      errMsg: error.message || '获取数据失败'
    };
  }
};

// 获取指定日期的预约数量
const getAppointmentsCountByDate = async (date, storeId) => {
  const res = await db.collection('appointments')
    .where({
      date: date,
      storeId: storeId,
      status: db.command.neq('cancelled')
    })
    .count();

  return { success: true, data: res.total };
};

// 获取指定日期的所有预约
const getAppointmentsByDate = async (date, storeId) => {
  const res = await db.collection('appointments')
    .where({
      date: date,
      storeId: storeId || 'default',
      status: db.command.neq('cancelled')
    })
    .get();

  return { success: true, data: res.data };
};

// 云函数入口
exports.main = async (event, context) => {
  // 优先使用微信自动提供的 openid，其次使用手动传递的
  const autoOpenid = event?.userInfo?.openid || event?.openid || '';
  
  const { type, data, storeId } = event;

  console.log('[云函数入口] 调用类型:', type, 'openid:', autoOpenid);

  try {
    switch (type) {
      case 'createAppointment':
        return await createAppointment(data);

      case 'getMyAppointments':
        return await getMyAppointments(autoOpenid);

      case 'getAllAppointments':
        return await getAllAppointments(storeId, autoOpenid);

      case 'updateAppointmentStatus':
        return await updateAppointmentStatus(data, autoOpenid);

      case 'deleteAppointment':
        return await deleteAppointment(data.id, autoOpenid);

      case 'getPendingAppointmentsCount':
        return await getPendingAppointmentsCount(storeId);

      case 'getPendingActionsCount':
        return await getPendingActionsCount(storeId);

      case 'getAppointmentsCountByDate':
        return await getAppointmentsCountByDate(data.date, data.storeId || storeId);

      case 'getAppointmentsByDate':
        return await getAppointmentsByDate(data.date, data.storeId);

      case 'requestCancelAppointment':
        return await requestCancelAppointment(data.appointmentId, autoOpenid);

      case 'cancelMyAppointment':
        return await cancelMyAppointment(data.appointmentId, autoOpenid);

      case 'deleteMyAppointment':
        return await deleteMyAppointment(data.appointmentId, autoOpenid);

      case 'handleCancelRequest':
        return await handleCancelRequest(data, autoOpenid);

      case 'diagnose':
        // 诊断方法：检查数据库状态
        return await diagnose();

      default:
        return { success: false, errMsg: '未知操作类型' };
    }
  } catch (error) {
    console.error('[云函数入口] 错误:', error);
    return { success: false, errMsg: error.message };
  }
};

// 诊断方法：检查数据库状态
const diagnose = async () => {
  try {
    console.log('[诊断] 开始检查数据库状态');
    
    // 1. 检查 availableDates 集合中的所有记录
    const allDates = await db.collection('availableDates').get();
    console.log('[诊断] availableDates 集合中的所有记录:', allDates.data);
    
    // 2. 检查 storeId 为 'default' 的记录
    const defaultDates = await db.collection('availableDates').where({ storeId: 'default' }).get();
    console.log('[诊断] storeId 为 default 的记录:', defaultDates.data);
    
    // 3. 统计各日期的记录数
    const stats = {};
    for (const record of allDates.data) {
      const key = `${record.date}|${record.storeId}`;
      stats[key] = (stats[key] || 0) + 1;
    }
    console.log('[诊断] 日期统计:', stats);
    
    return {
      success: true,
      data: {
        totalRecords: allDates.data.length,
        defaultStoreRecords: defaultDates.data.length,
        allRecords: allDates.data,
        defaultRecords: defaultDates.data,
        stats: stats
      }
    };
  } catch (error) {
    console.error('[诊断] 检查失败:', error);
    return {
      success: false,
      errMsg: error.message,
      data: {
        error: error.toString()
      }
    };
  }
};
