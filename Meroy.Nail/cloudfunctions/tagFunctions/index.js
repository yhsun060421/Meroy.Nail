// cloudfunctions/tagFunctions/index.js
// 标签管理云函数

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

// 获取所有标签
const getAllTags = async () => {
  const res = await db.collection('tags').get();
  return { success: true, data: res.data };
};

// 添加标签
const addTag = async (name, tagType, openid) => {
  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, message: '无权限，仅管理员可操作' };
  }

  await db.collection('tags').add({
    data: {
      name,
      type: tagType || 'custom',
      createdAt: new Date().toLocaleString()
    }
  });
  return { success: true };
};

// 删除标签
const deleteTag = async (name, openid) => {
  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, message: '无权限，仅管理员可操作' };
  }

  await db.collection('tags').where({ name }).remove();
  return { success: true };
};

// 更新标签
const updateTag = async (oldName, newName, openid) => {
  const isAdmin = await checkAdmin(db, openid);
  if (!isAdmin) {
    return { success: false, message: '无权限，仅管理员可操作' };
  }

  await db.collection('tags').where({ name: oldName }).update({
    data: {
      name: newName
    }
  });

  const worksRes = await db.collection('works').field({
    _id: true,
    category: true
  }).get();

  const worksToUpdate = worksRes.data.filter(work =>
    Array.isArray(work.category) && work.category.includes(oldName)
  );

  const updatePromises = worksToUpdate.map(work => {
    const newCategory = work.category.map(cat =>
      cat === oldName ? newName : cat
    );
    return db.collection('works').doc(work._id).update({
      data: { category: newCategory }
    });
  });

  await Promise.all(updatePromises);

  return {
    success: true,
    message: `已更新标签，同步更新了 ${worksToUpdate.length} 个作品`
  };
};

exports.main = async (event, context) => {
  const { type, openid } = event;

  switch (type) {
    case 'getAllTags':
      return await getAllTags();
    case 'addTag':
      return await addTag(event.name, event.tagType, openid);
    case 'deleteTag':
      return await deleteTag(event.name, openid);
    case 'updateTag':
      return await updateTag(event.oldName, event.newName, openid);
    default:
      return { success: false, message: '未知操作类型' };
  }
};
