import { pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2';

const MODEL = 'onnx-community/SmolLM2-360M-Instruct-ONNX';
let generator = null;

async function loadModel() {
  if (generator) return;
  self.postMessage({ type: 'status', text: 'Preparing the on-device AI…' });
  const progress_callback = event => {
    if (event.status === 'progress') {
      const percent = Number.isFinite(event.progress) ? Math.round(event.progress) : null;
      const file = event.file ? event.file.split('/').pop() : 'model files';
      self.postMessage({ type: 'progress', text: percent === null ? `Downloading ${file}…` : `Downloading AI model · ${percent}%` });
    } else if (event.status === 'done' && event.file) {
      self.postMessage({ type: 'status', text: 'Setting up the model…' });
    }
  };

  if (self.navigator.gpu) {
    try {
      generator = await pipeline('text-generation', MODEL, {
        device: 'webgpu', dtype: 'q4f16', progress_callback
      });
    } catch (error) {
      self.postMessage({ type: 'status', text: 'GPU mode is unavailable; trying the slower CPU mode…' });
    }
  }
  if (!generator) {
    generator = await pipeline('text-generation', MODEL, {
      device: 'wasm', dtype: 'q4', progress_callback
    });
  }
  self.postMessage({ type: 'ready' });
}

self.onmessage = async event => {
  const { id, messages, type } = event.data || {};
  if (type === 'load') {
    try {
      await loadModel();
    } catch (error) {
      self.postMessage({ type: 'load-error', message: error?.message || 'The on-device model could not start.' });
    }
    return;
  }
  try {
    await loadModel();
    const result = await generator(messages, {
      max_new_tokens: 150,
      do_sample: false,
      repetition_penalty: 1.08
    });
    const generated = result?.[0]?.generated_text;
    const last = Array.isArray(generated) ? generated.at(-1) : generated;
    const answer = typeof last === 'string' ? last : (last?.content || 'I could not make a clear answer. Please try asking in a different way.');
    self.postMessage({ type: 'answer', id, answer: answer.slice(0, 1800) });
  } catch (error) {
    self.postMessage({ type: 'error', id, message: error?.message || 'The on-device model could not start.' });
  }
};
