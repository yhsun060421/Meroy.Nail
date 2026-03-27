// posterFunctions/index.js - 活动海报管理云函数
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const _ = db.command;

/**
 * 活动海报管理云函数
 * 支持功能：
 * - getActivePosters: 获取所有活动中的海报
 * - addPoster: 添加新海报（管理员）
 * - deletePoster: 删除海报（管理员）
 * - updatePoster: 更新海报信息（管理员）
 * - reorderPosters: 调整海报排序（管理员）
 */
exports.main = async (event, context) => {
  const { type } = event;
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;

  console.log('[海报云函数] 请求类型:', type);
  console.log('[海报云函数] 完整事件对象:', JSON.stringify(event));

  try {
    switch (type) {
      case 'getActivePosters':
        return await getActivePosters();
      case 'addPoster':
        return await addPoster(event, openid);
      case 'deletePoster':
        return await deletePoster(event, openid);
      case 'updatePoster':
        return await updatePoster(event, openid);
      case 'reorderPosters':
        return await reorderPosters(event, openid);
      default:
        return {
          success: false,
          errMsg: '未知的请求类型'
        };
    }
  } catch (err) {
    console.error('[海报云函数] 错误:', err);
    return {
      success: false,
      errMsg: err.message
    };
  }
};

/**
 * 获取所有活动中的海报
 */
async function getActivePosters() {
  console.log('[海报云函数] 获取活动海报列表');

  try {
    const result = await db
      .collection('posters')
      .where({
        isActive: true
      })
      .orderBy('order', 'asc')
      .orderBy('createTime', 'desc')
      .get();

    console.log('[海报云函数] 查询成功，海报数量:', result.data.length);

    return {
      success: true,
      data: result.data
    };
  } catch (err) {
    console.error('[海报云函数] 获取海报失败:', err);
    throw err;
  }
}

/**
 * 添加新海报
 */
async function addPoster(event, openid) {
  const { title, description, imageUrl, linkType, linkUrl } = event;

  console.log('[海报云函数] 添加海报:', { title, description, imageUrl, linkType, linkUrl });

  if (!imageUrl) {
    return {
      success: false,
      errMsg: '图片不能为空'
    };
  }

  try {
    const result = await db.collection('posters').add({
      data: {
        title: title || '活动海报',
        description: description || '',
        imageUrl,
        linkType: linkType || 'none',
        linkUrl: linkUrl || '',
        isActive: true,
        order: 1,
        createTime: db.serverDate(),
        updateTime: db.serverDate(),
        createBy: openid
      }
    });

    console.log('[海报云函数] 添加海报成功, ID:', result._id);

    return {
      success: true,
      data: {
        _id: result._id
      }
    };
  } catch (err) {
    console.error('[海报云函数] 添加海报失败:', err);
    throw err;
  }
}

/**
 * 删除海报
 */
async function deletePoster(event, openid) {
  const { posterId } = event;

  console.log('[海报云函数] 删除海报:', posterId);

  if (!posterId) {
    return {
      success: false,
      errMsg: '海报ID不能为空'
    };
  }

  try {
    // 删除海报
    await db.collection('posters').doc(posterId).remove();

    console.log('[海报云函数] 删除海报成功');

    return {
      success: true
    };
  } catch (err) {
    console.error('[海报云函数] 删除海报失败:', err);
    throw err;
  }
}

/**
 * 更新海报信息
 */
async function updatePoster(event, openid) {
  const { posterId, title, description, imageUrl, linkType, linkUrl, isActive } = event;

  console.log('[海报云函数] 更新海报:', posterId);

  if (!posterId) {
    return {
      success: false,
      errMsg: '海报ID不能为空'
    };
  }

  try {
    // 构建更新数据
    const updateData = {
      updateTime: db.serverDate()
    };

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    if (linkType !== undefined) updateData.linkType = linkType;
    if (linkUrl !== undefined) updateData.linkUrl = linkUrl;
    if (isActive !== undefined) updateData.isActive = isActive;

    // 更新海报
    await db.collection('posters').doc(posterId).update({
      data: updateData
    });

    console.log('[海报云函数] 更新海报成功');

    return {
      success: true
    };
  } catch (err) {
    console.error('[海报云函数] 更新海报失败:', err);
    throw err;
  }
}

/**
 * 调整海报排序
 */
async function reorderPosters(event, openid) {
  const { posterIds } = event;

  console.log('[海报云函数] 调整海报排序:', posterIds);

  if (!posterIds || !Array.isArray(posterIds)) {
    return {
      success: false,
      errMsg: '海报ID列表不能为空'
    };
  }

  try {
    // 批量更新排序
    const promises = posterIds.map((posterId, index) => {
      return db.collection('posters').doc(posterId).update({
        data: {
          order: index + 1,
          updateTime: db.serverDate()
        }
      });
    });

    await Promise.all(promises);

    console.log('[海报云函数] 调整海报排序成功');

    return {
      success: true
    };
  } catch (err) {
    console.error('[海报云函数] 调整海报排序失败:', err);
    throw err;
  }
}

/**
 * 检查管理员权限
 */
async function checkAdminPermission(openid) {
  try {
    const result = await db
      .collection('users')
      .where({
        openid: openid
      })
      .get();

    if (result.data.length === 0) {
      return false;
    }

    const user = result.data[0];
    return user.isAdmin === true;
  } catch (err) {
    console.error('[海报云函数] 检查管理员权限失败:', err);
    return false;
  }
}
