export async function onRequestPost(context) {
  const { request, env } = context;
  // 1. 获取前端提交的数据
  const userData = await request.json();

  // 2. 调用 Grok API（Key 从环境变量 env 里安全读取，不要写死在这里）
  const grokResponse = await fetch('https://api.x.ai/v1/responses', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${env.XAI_API_KEY}`, // 稍后会在 Cloudflare 后台配置这个变量
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'grok-4.7',
      input: `用户填写了：${JSON.stringify(userData)}。请根据这些信息回复。`
    })
  });

  const grokData = await grokResponse.json();
  // 3. 提取文本回复并返回给前端
  const replyText = grokData.output_text || 'Grok 没有返回有效内容';

  return new Response(JSON.stringify({ reply: replyText }), {
    headers: { 'Content-Type': 'application/json' }
  });
}