// Thu âm giọng mình để so với giọng mẫu. Bản ghi chỉ nằm trong bộ nhớ, đóng app là mất.
// Giới hạn 15 giây/lần vì iOS có lỗi đã biết với bản ghi dài.

export const MAX_SECONDS = 15;

export const recorderSupported = () =>
  typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

function pickType() {
  const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac'];
  return types.find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
}

export async function record({ onTick } = {}) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const type = pickType();
  const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  let seconds = 0;
  let timer;
  const done = new Promise((resolve) => {
    rec.onstop = () => {
      clearInterval(timer);
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: rec.mimeType || type || 'audio/mp4' });
      resolve(URL.createObjectURL(blob));
    };
  });
  rec.start();
  timer = setInterval(() => {
    seconds += 1;
    onTick?.(seconds);
    if (seconds >= MAX_SECONDS && rec.state === 'recording') rec.stop();
  }, 1000);
  return { stop: () => rec.state === 'recording' && rec.stop(), done };
}
