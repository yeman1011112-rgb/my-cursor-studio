export const runtime = 'nodejs';
export const maxDuration = 60;

const API = 'https://aihorde.net/api/v2';
const headers = {
  'Content-Type': 'application/json',
  apikey: '0000000000',
  'Client-Agent': 'MyCursorStudio:1.0.0:github.com/yeman1011112-rgb/my-cursor-studio'
};

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const image = form.get('image');
    const prompt = form.get('prompt');
    if (!(image instanceof File) || typeof prompt !== 'string' || !prompt.trim()) {
      return Response.json({ error: '이미지와 생성 설명을 확인해 주세요.' }, { status: 400 });
    }
    if (image.size > 8 * 1024 * 1024) {
      return Response.json({ error: 'AI 참고 이미지는 8MB 이하로 보내 주세요.' }, { status: 413 });
    }

    const bytes = Buffer.from(await image.arrayBuffer());
    const base64 = bytes.toString('base64');
    const submit = await fetch(`${API}/generate/async`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        prompt: prompt.trim(),
        params: {
          width: 512,
          height: 512,
          steps: 25,
          cfg_scale: 7,
          denoising_strength: 0.62,
          n: 1
        },
        nsfw: false,
        censor_nsfw: true,
        source_image: base64,
        source_processing: 'img2img',
        r2: true
      }),
      cache: 'no-store'
    });
    const submitted = await submit.json().catch(() => null);
    if (!submit.ok || !submitted?.id) {
      return Response.json({ error: submitted?.message || submitted?.errors?.[0]?.message || 'AI Horde가 요청을 받지 못했어요. 잠시 후 다시 시도해 주세요.' }, { status: submit.status || 502 });
    }

    const id = submitted.id as string;
    const deadline = Date.now() + 48_000;
    while (Date.now() < deadline) {
      await wait(1800);
      const checkResponse = await fetch(`${API}/generate/check/${id}`, { headers: { apikey: '0000000000' }, cache: 'no-store' });
      const check = await checkResponse.json().catch(() => null);
      if (!checkResponse.ok) {
        return Response.json({ error: 'AI 생성 상태를 확인하지 못했어요. 다시 시도해 주세요.' }, { status: 502 });
      }
      if (check?.faulted) {
        return Response.json({ error: '사용 가능한 무료 작업자가 없어 생성에 실패했어요. 잠시 후 다시 시도해 주세요.' }, { status: 503 });
      }
      if (check?.done) {
        const resultResponse = await fetch(`${API}/generate/status/${id}`, { headers: { apikey: '0000000000' }, cache: 'no-store' });
        const result = await resultResponse.json().catch(() => null);
        const url = result?.generations?.[0]?.img;
        if (!resultResponse.ok || typeof url !== 'string') {
          return Response.json({ error: '생성 결과를 가져오지 못했어요.' }, { status: 502 });
        }
        const imageResponse = await fetch(url, { cache: 'no-store' });
        if (!imageResponse.ok) return Response.json({ error: '생성된 이미지를 다운로드하지 못했어요.' }, { status: 502 });
        const output = Buffer.from(await imageResponse.arrayBuffer()).toString('base64');
        return Response.json({ image: output, mimeType: imageResponse.headers.get('content-type') || 'image/webp' });
      }
    }
    return Response.json({ error: '무료 작업자 대기 시간이 길어요. 잠시 후 다시 시도해 주세요.' }, { status: 504 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : 'AI 이미지 생성 중 오류가 발생했어요.' }, { status: 500 });
  }
}
