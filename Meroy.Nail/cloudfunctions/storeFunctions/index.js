const cloud = require('wx-server-sdk');
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
});

const db = cloud.database();
const _ = db.command;

// 获取所有门店
const getAllStores = async () => {
  try {
    const res = await db.collection('stores')
      .where({ isActive: true })
      .orderBy('createdAt', 'asc')
      .get();

    console.log('查询到的门店数据:', res.data);

    return {
      success: true,
      data: res.data
    };
  } catch (e) {
    console.error('获取门店失败:', e);
    return {
      success: false,
      errMsg: e.message,
      data: []
    };
  }
};

// 获取单个门店详情
const getStoreById = async (event) => {
  try {
    const { storeId } = event;
    const res = await db.collection('stores')
      .doc(storeId)
      .get();

    if (res.data) {
      return {
        success: true,
        data: res.data
      };
    } else {
      return {
        success: false,
        errMsg: '门店不存在'
      };
    }
  } catch (e) {
    return {
      success: false,
      errMsg: e.message
    };
  }
};

// 添加门店
const addStore = async (event) => {
  try {
    const { storeData } = event;

    // 检查是否已存在
    const existing = await db.collection('stores')
      .where({ name: storeData.name })
      .get();

    if (existing.data.length > 0) {
      return {
        success: false,
        errMsg: '门店名称已存在'
      };
    }

    await db.collection('stores').add({
      data: {
        ...storeData,
        isActive: true,
        createdAt: new Date()
      }
    });

    return {
      success: true,
      errMsg: '门店添加成功'
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e.message
    };
  }
};

// 更新门店
const updateStore = async (event) => {
  try {
    const { storeId, storeData } = event;

    await db.collection('stores')
      .doc(storeId)
      .update({
        data: {
          ...storeData,
          updatedAt: new Date()
        }
      });

    return {
      success: true,
      errMsg: '门店更新成功'
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e.message
    };
  }
};

// 删除门店（软删除，设置 isActive 为 false）
const deleteStore = async (event) => {
  try {
    const { storeId } = event;

    await db.collection('stores')
      .doc(storeId)
      .update({
        data: {
          isActive: false,
          deletedAt: new Date()
        }
      });

    return {
      success: true,
      errMsg: '门店删除成功'
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e.message
    };
  }
};

// 云函数入口函数
exports.main = async (event, context) => {
  console.log('云函数调用类型:', event.type);
  console.log('云函数接收到的数据:', event);

  switch (event.type) {
    case 'getAllStores':
      return await getAllStores();
    case 'getStoreById':
      return await getStoreById(event);
    case 'addStore':
      return await addStore(event);
    case 'updateStore':
      return await updateStore(event);
    case 'deleteStore':
      return await deleteStore(event);
    default:
      return {
        success: false,
        errMsg: '未知的函数类型'
      };
  }
};
