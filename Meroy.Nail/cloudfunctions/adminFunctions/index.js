// adminFunctions/index.js - 管理员功能云函数
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();
const _ = db.command;

/**
 * 检查管理员权限
 */
async function checkAdmin(db, openid) {
  try {
    const res = await db.collection('users')
      .where({
        openid: openid
      })
      .get();

    if (res.data.length === 0) {
      return false;
    }

    return res.data[0].isAdmin === true;
  } catch (error) {
    console.error('检查管理员权限失败:', error);
    return false;
  }
}

/**
 * 获取仪表盘统计数据
 */
const getDashboardStats = async (operatorOpenid) => {
  const isAdmin = await checkAdmin(db, operatorOpenid);
  if (!isAdmin) {
    return { success: false, errMsg: '无权限，仅管理员可查看统计数据' };
  }

  try {
    // 1. 获取总注册人数
    const usersCount = await db.collection('users').count();
    const totalUsers = usersCount.total;

    // 2. 获取会员人数（membershipType 不为 none 的用户）
    const membersCount = await db.collection('users')
      .where({
        membershipType: _.neq('none').and(_.exists(true))
      })
      .count();
    const totalMembers = membersCount.total;

    // 3. 获取待处理预约数（status 为 pending）
    const pendingAppointmentsRes = await db.collection('appointments')
      .where({
        status: 'pending'
      })
      .count();
    const pendingAppointments = pendingAppointmentsRes.total;

    // 4. 获取取消申请数（status 为 cancel_requested）
    const cancelRequestsRes = await db.collection('appointments')
      .where({
        status: 'cancel_requested'
      })
      .count();
    const cancelRequests = cancelRequestsRes.total;

    return {
      success: true,
      data: {
        totalUsers,
        totalMembers,
        pendingAppointments,
        cancelRequests
      }
    };
  } catch (error) {
    console.error('获取统计数据失败:', error);
    return { success: false, errMsg: '获取统计数据失败: ' + error.message };
  }
};

/**
 * 云函数入口函数
 */
exports.main = async (event, context) => {
  const { type, operatorOpenid, data } = event;
  const wxContext = cloud.getWXContext();
  const openid = operatorOpenid || wxContext.OPENID;

  console.log('[AdminFunctions] 请求类型:', type);
  console.log('[AdminFunctions] 操作者 openid:', openid);

  try {
    switch (type) {
      case 'getDashboardStats':
        return await getDashboardStats(openid);

      default:
        return {
          success: false,
          errMsg: '未知的请求类型'
        };
    }
  } catch (err) {
    console.error('[AdminFunctions] 错误:', err);
    return {
      success: false,
      errMsg: err.message
    };
  }
};
