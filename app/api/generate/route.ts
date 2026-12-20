export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: Request) {
  const apiKey = process.env.POLLINATIONS_API_KEY;
  if (!apiKey) {
    return Response.json({ error: 'AI 연결 설정이 아직 완료되지 않았어요. Vercel 환경 변수 POLLINATIONS_API_KEY 설정이 필요해요.' }, { status: 503 });
  }

  try {
    const form = await request.formData();
    const image = form.get('image');
    const prompt = form.get('prompt');
    if (!(image instanceof File) || typeof prompt !== 'string' || !prompt.trim()) {
      return Response.json({ error: '이미지와 생성 설명을 확인해 주세요.' }, { status: 400 });
    }
    if (image.size > 20 * 1024 * 1024) {
      return Response.json({ error: 'AI 참고 이미지는 20MB 이하로 보내 주세요.' }, { status: 413 });
    }

    const upstream = new FormData();
    upstream.append('image', image, image.name || 'reference.png');
    upstream.append('prompt', prompt);
    upstream.append('model', 'black-forest-labs/flux.2-klein-4b');
    upstream.append('size', '1024x1024');
    upstream.append('response_format', 'b64_json');

    const result = await fetch('https://gen.pollinations.ai/v1/images/edits', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: upstream,
      cache: 'no-store'
    });
    const payload = await result.json().catch(() => null);
    if (!result.ok) {
      const message = payload?.error?.message || payload?.message || `Pollinations 요청 실패 (${result.status})`;
      return Response.json({ error: message }, { status: result.status });
    }
    const item = payload?.data?.[0];
    if (!item?.b64_json) {
      return Response.json({ error: 'AI 응답에서 이미지 데이터를 찾지 못했어요.' }, { status: 502 });
    }
    return Response.json({ image: item.b64_json, mimeType: 'image/png' });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'AI 이미지 편집 중 오류가 발생했어요.' }, { status: 500 });
  }
}
