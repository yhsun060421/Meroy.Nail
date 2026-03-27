// cloudfunctions/dateFunctions/index.js
// 日期管理云函数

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
    console.error('检查管理员权限失败:', error);
    return false;
  }
}

/**
 * 确保 availableDates 集合存在
 */
async function ensureCollectionExists(db) {
  try {
    // 尝试查询集合，如果不存在会抛出错误
    await db.collection('availableDates').limit(1).get();
    return true;
  } catch (error) {
    console.error('availableDates 集合不存在:', error);
    // 返回 false，让调用方知道集合不存在
    return false;
  }
}

// 添加可预约日期
const addAvailableDate = async (date, storeId = 'default', openid) => {
  console.log('[DateFunctions] addAvailableDate 被调用');
  console.log('[DateFunctions] 参数:', { date, storeId, openid });
  
  // 首先检查集合是否存在
  const collectionExists = await ensureCollectionExists(db);
  if (!collectionExists) {
    return {
      success: false,
      errMsg: '数据库集合不存在，请联系管理员运行数据库初始化'
    };
  }

  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可操作' };
  }

  try {
    console.log('[DateFunctions] 查询已存在的日期，条件:', { date, storeId });
    
    const existingRes = await db.collection('availableDates')
      .where({ date, storeId })
      .get();

    console.log('[DateFunctions] 已存在的日期数量:', existingRes.data.length);

    if (existingRes.data.length > 0) {
      return { success: false, errMsg: '该日期已存在' };
    }

    console.log('[DateFunctions] 准备添加日期:', {
      date,
      storeId,
      startTime: '09:00',
      endTime: '18:00',
      maxCount: 10
    });

    await db.collection('availableDates').add({
      data: {
        date,
        storeId,
        startTime: '09:00',
        endTime: '18:00',
        maxCount: 10,
        createdAt: new Date().toISOString()
      }
    });

    console.log('[DateFunctions] 日期添加成功');
    return { success: true };
  } catch (error) {
    console.error('[DateFunctions] 添加可预约日期失败:', error);
    return { success: false, errMsg: '添加失败: ' + error.message };
  }
};

// 更新日期设置
const updateDateSettings = async (data, openid) => {
  // 首先检查集合是否存在
  const collectionExists = await ensureCollectionExists(db);
  if (!collectionExists) {
    return {
      success: false,
      errMsg: '数据库集合不存在，请联系管理员运行数据库初始化'
    };
  }

  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可操作' };
  }

  try {
    const { date, startTime, endTime, maxCount, storeId = 'default' } = data;

    const existingRes = await db.collection('availableDates')
      .where({ date, storeId })
      .get();

    if (existingRes.data.length > 0) {
      await db.collection('availableDates')
        .doc(existingRes.data[0]._id)
        .update({
          data: {
            startTime,
            endTime,
            maxCount,
            updatedAt: new Date().toISOString()
          }
        });
    } else {
      await db.collection('availableDates').add({
        data: {
          date,
          storeId,
          startTime,
          endTime,
          maxCount,
          createdAt: new Date().toISOString()
        }
      });
    }

    return { success: true };
  } catch (error) {
    console.error('更新日期设置失败:', error);
    return { success: false, errMsg: '更新失败: ' + error.message };
  }
};

// 获取可预约日期列表
const getAvailableDates = async (storeId) => {
  console.log('[DateFunctions] getAvailableDates 被调用，storeId:', storeId);
  
  // 首先检查集合是否存在
  const collectionExists = await ensureCollectionExists(db);
  if (!collectionExists) {
    console.error('[DateFunctions] 集合不存在');
    return {
      success: false,
      errMsg: '数据库集合不存在，请联系管理员运行数据库初始化',
      data: []
    };
  }

  try {
    let query = db.collection('availableDates');

    if (storeId) {
      query = query.where({ storeId });
      console.log('[DateFunctions] 查询条件包含 storeId:', storeId);
    }

    const res = await query.get();
    console.log('[DateFunctions] 查询结果数量:', res.data.length);
    console.log('[DateFunctions] 查询结果:', res.data);
    return { success: true, data: res.data };
  } catch (error) {
    console.error('[DateFunctions] 获取可预约日期列表失败:', error);
    return {
      success: false,
      errMsg: '获取失败: ' + error.message,
      data: []
    };
  }
};

// 删除日期设置
const deleteDateSettings = async (date, storeId = 'default', openid) => {
  // 首先检查集合是否存在
  const collectionExists = await ensureCollectionExists(db);
  if (!collectionExists) {
    return {
      success: false,
      errMsg: '数据库集合不存在，请联系管理员运行数据库初始化'
    };
  }

  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可操作' };
  }

  try {
    const existingRes = await db.collection('availableDates')
      .where({ date, storeId })
      .get();

    if (existingRes.data.length > 0) {
      await db.collection('availableDates')
        .doc(existingRes.data[0]._id)
        .remove();
    }

    return { success: true };
  } catch (error) {
    console.error('删除日期设置失败:', error);
    return { success: false, errMsg: '删除失败: ' + error.message };
  }
};

// 删除可预约日期（别名）
const removeAvailableDate = async (date, storeId = 'default', openid) => {
  return await deleteDateSettings(date, storeId, openid);
};

// 云函数入口
exports.main = async (event, context) => {
  const { type, data, storeId, openid } = event;

  try {
    switch (type) {
      case 'addAvailableDate':
        return await addAvailableDate(data.date, storeId || 'default', openid);

      case 'getAvailableDates':
        return await getAvailableDates(storeId);

      case 'updateDateSettings':
        return await updateDateSettings({ ...data, storeId: storeId || 'default' }, openid);

      case 'deleteDateSettings':
        return await deleteDateSettings(data.date, storeId || 'default', openid);

      case 'removeAvailableDate':
        return await removeAvailableDate(data.date, storeId || 'default', openid);

      default:
        return { success: false, errMsg: '未知操作类型' };
    }
  } catch (error) {
    return { success: false, errMsg: error.message };
  }
};
