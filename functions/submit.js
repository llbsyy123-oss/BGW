export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    
    // 1. 获取前端发来的数据
    const userData = await request.json();

    // 2. 检查密钥是否存在
    if (!env.XAI_API_KEY) {
      return new Response(JSON.stringify({ error: "未配置 XAI_API_KEY 变量" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    // 3. 请求 Grok API
    const grokResponse = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.XAI_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'grok-beta', // 如果你用的是最新的，可以改成 grok-2 或官方文档说明的模型
        messages: [
          { role: "system", content: "你是一个友好的助手。" },
          { role: "user", content: `用户名字：${userData.name}。留言：${userData.message}` }
        ]
      })
    });

    const grokData = await grokResponse.json();

    // 4. 处理返回结果
    if (!grokResponse.ok) {
      return new Response(JSON.stringify({ error: grokData.error?.message || "Grok API 请求失败" }), {
        status: grokResponse.status,
        headers: { "Content-Type": "application/json" }
      });
    }

    // 提取回复文字
    const replyText = grokData.choices[0].message.content;

    // 5. 把结果返回给前端
    return new Response(JSON.stringify({ reply: replyText }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
