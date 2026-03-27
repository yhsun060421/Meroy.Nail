// cloudfunctions/initDatabase/index.js
// 数据库初始化云函数 - 初始化所有必需的集合

const cloud = require('wx-server-sdk');
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

exports.main = async (event, context) => {
  const db = cloud.database();

  try {
    console.log('开始初始化数据库...');

    // 1. 初始化标签集合
    const defaultTags = [
      { name: '手绘', type: 'default' },
      { name: '渐变', type: 'default' },
      { name: '晕染', type: 'default' },
      { name: '猫眼', type: 'default' },
      { name: '腮红', type: 'default' },
      { name: '贴纸', type: 'default' },
      { name: '粘钻', type: 'default' }
    ];

    const existingTags = await db.collection('tags').get();
    const existingTagNames = existingTags.data.map(t => t.name);
    const tagsToAdd = defaultTags.filter(tag => !existingTagNames.includes(tag.name));

    if (tagsToAdd.length > 0) {
      for (const tag of tagsToAdd) {
        await db.collection('tags').add({
          data: {
            ...tag,
            createdAt: new Date().toLocaleString()
          }
        });
      }
      console.log('添加标签:', tagsToAdd.length, '个');
    }

    // 2. 初始化默认作品集合
    const defaultWorks = [
      {
        name: '可爱小熊',
        image: 'https://via.placeholder.com/400x400/FFB6C1/ffffff?text=小熊',
        category: '手绘',
        description: '萌系小熊手绘图案',
        isCustom: false
      },
      {
        name: '清新花卉',
        image: 'https://via.placeholder.com/400x400/FFB6C1/ffffff?text=花卉',
        category: '手绘',
        description: '精致花卉手绘',
        isCustom: false
      },
      {
        name: '粉色渐变',
        image: 'https://via.placeholder.com/400x400/FFB6C1/ffffff?text=粉色',
        category: '渐变',
        description: '温柔粉色渐变',
        isCustom: false
      }
    ];

    const existingWorks = await db.collection('works').get();
    if (existingWorks.data.length === 0) {
      for (const work of defaultWorks) {
        await db.collection('works').add({
          data: {
            ...work,
            createdAt: new Date().toLocaleString(),
            updatedAt: new Date().toLocaleString()
          }
        });
      }
      console.log('添加作品:', defaultWorks.length, '个');
    }

    // 3. 初始化可预约日期集合（创建一个示例日期，激活集合）
    try {
      const existingDates = await db.collection('availableDates').get();
      if (existingDates.data.length === 0) {
        // 添加明天的日期作为示例
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

        await db.collection('availableDates').add({
          data: {
            date: dateStr,
            storeId: 'default',
            startTime: '09:00',
            endTime: '18:00',
            maxCount: 10,
            createdAt: new Date().toISOString()
          }
        });
        console.log('初始化日期集合，添加示例日期:', dateStr);
      } else {
        console.log('availableDates 集合已存在，包含', existingDates.data.length, '条记录');
      }
    } catch (datesErr) {
      console.error('初始化 availableDates 集合失败:', datesErr);
      // 尝试创建一条记录来激活集合
      try {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const dateStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

        await db.collection('availableDates').add({
          data: {
            date: dateStr,
            storeId: 'default',
            startTime: '09:00',
            endTime: '18:00',
            maxCount: 10,
            createdAt: new Date().toISOString()
          }
        });
        console.log('通过添加记录成功激活 availableDates 集合');
      } catch (retryErr) {
        console.error('无法创建 availableDates 集合，请检查数据库权限:', retryErr);
      }
    }

    // 4. 确保预约集合存在
    await db.collection('appointments').limit(1).get();
    console.log('预约集合已就绪');

    // 5. 确保用户集合存在
    await db.collection('users').limit(1).get();
    console.log('用户集合已就绪');

    // 6. 确保门店集合存在
    await db.collection('stores').limit(1).get();
    console.log('门店集合已就绪');

    // 7. 初始化海报集合 (posters)
    try {
      await db.collection('posters').limit(1).get();
      console.log('海报集合已就绪');
    } catch (posterErr) {
      // 集合不存在，创建一条示例记录来激活集合
      try {
        await db.collection('posters').add({
          data: {
            title: '示例海报',
            description: '这是一个示例海报',
            imageUrl: 'https://via.placeholder.com/1920x1080/FFB6C1/ffffff?text=示例海报',
            linkType: 'none',
            linkUrl: '',
            isActive: true,
            order: 1,
            createTime: db.serverDate(),
            updateTime: db.serverDate(),
            createBy: 'system'
          }
        });
        console.log('成功创建海报集合并添加示例数据');
      } catch (createErr) {
        console.error('创建海报集合失败:', createErr);
      }
    }

    // 8. 初始化价目表集合 (prices)
    try {
      await db.collection('prices').limit(1).get();
      console.log('价目表集合已就绪');
    } catch (priceErr) {
      // 集合不存在，创建一条示例记录来激活集合
      try {
        await db.collection('prices').add({
          data: {
            title: '示例价目表',
            imageUrl: 'https://via.placeholder.com/750x1000/FFB6C1/ffffff?text=示例价目表',
            isActive: true,
            order: 1,
            createTime: db.serverDate(),
            createBy: 'system'
          }
        });
        console.log('成功创建价目表集合并添加示例数据');
      } catch (createErr) {
        console.error('创建价目表集合失败:', createErr);
      }
    }

    return {
      success: true,
      message: '数据库初始化完成',
      data: {
        collections: ['tags', 'works', 'availableDates', 'appointments', 'users', 'stores', 'posters', 'prices']
      }
    };
  } catch (err) {
    console.error('数据库初始化失败:', err);
    return {
      success: false,
      message: '数据库初始化失败: ' + err.message
    };
  }
};
