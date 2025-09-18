const mysql = require('mysql2');

// 创建连接配置，请替换为你自己的参数
const connection = mysql.createConnection({
  host: '127.0.0.1', // 或者 127.0.0.1
  port: 3306, // 确保端口正确
  user: 'root', // 你的MySQL用户名
  password: '111', // 你的MySQL密码
  database: 'ai_goal_platform', // 可选：尝试连接一个已存在的数据库。如果只是测连通性，可以去掉这行。
});

// 尝试连接
connection.connect((err) => {
  if (err) {
    console.error('❌ 连接失败:', err.message);
    console.error('错误代码:', err.code);
    process.exit(1); // 非0退出码表示失败
  } else {
    console.log('✅ 连接成功！');
    connection.end(); // 关闭连接
  }
});
