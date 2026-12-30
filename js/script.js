document.addEventListener('DOMContentLoaded', () => {
  let currentMode = 'caesar';

  const tabBtns = document.querySelectorAll('.tab-btn');
  const controlCaesar = document.getElementById('controlCaesar');
  const controlVigenere = document.getElementById('controlVigenere');
  const controlSha256 = document.getElementById('controlSha256');
  const actionButtons = document.getElementById('actionButtons');

  const inputText = document.getElementById('inputText');
  const outputText = document.getElementById('outputText');
  const outputLabel = document.getElementById('outputLabel');

  // 1. 凯撒密码算法（支持大小写英文字母偏移，其他字符原样保留）
  function caesarCipher(str, shift, decrypt = false) {
    const s = decrypt ? (26 - (shift % 26)) % 26 : shift % 26;
    return str.replace(/[a-zA-Z]/g, (char) => {
      const base = char <= 'Z' ? 65 : 97;
      return String.fromCharCode(((char.charCodeAt(0) - base + s) % 26) + base);
    });
  }

  // 2. 维吉尼亚多表密码算法
  function vigenereCipher(str, keyword, decrypt = false) {
    const cleanKey = keyword.toUpperCase().replace(/[^A-Z]/g, '') || 'KEY';
    let keyIndex = 0;
    return str.replace(/[a-zA-Z]/g, (char) => {
      const base = char <= 'Z' ? 65 : 97;
      const shift = cleanKey.charCodeAt(keyIndex % cleanKey.length) - 65;
      keyIndex++;
      const effectiveShift = decrypt ? (26 - shift) % 26 : shift;
      return String.fromCharCode(((char.charCodeAt(0) - base + effectiveShift) % 26) + base);
    });
  }

  // 3. 现代标准 SHA-256 哈希算法（调用浏览器原生 WebCrypto 接口）
  async function computeSHA256(str) {
    const msgBuffer = new TextEncoder().encode(str);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  // 统一执行计算
  async function processText(isDecrypt = false) {
    const text = inputText.value;
    if (currentMode === 'caesar') {
      const shift = parseInt(document.getElementById('caesarShift').value, 10) || 3;
      outputLabel.textContent = isDecrypt ? '解密还原结果（Plaintext）：' : '凯撒密文结果（Ciphertext）：';
      outputText.value = caesarCipher(text, shift, isDecrypt);
    } else if (currentMode === 'vigenere') {
      const key = document.getElementById('vigenereKey').value;
      outputLabel.textContent = isDecrypt ? '解密还原结果（Plaintext）：' : '维吉尼亚密文结果（Ciphertext）：';
      outputText.value = vigenereCipher(text, key, isDecrypt);
    } else if (currentMode === 'sha256') {
      outputLabel.textContent = 'SHA-256 数字指纹（64位十六进制摘要）：';
      outputText.value = await computeSHA256(text);
    }
  }

  // 切换标签页
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;

      controlCaesar.classList.toggle('hidden', currentMode !== 'caesar');
      controlVigenere.classList.toggle('hidden', currentMode !== 'vigenere');
      controlSha256.classList.toggle('hidden', currentMode !== 'sha256');
      actionButtons.classList.toggle('hidden', currentMode === 'sha256');

      processText(false);
    });
  });

  // 按钮与实时输入监听
  document.getElementById('btnEncrypt')?.addEventListener('click', () => processText(false));
  document.getElementById('btnDecrypt')?.addEventListener('click', () => processText(true));
  inputText?.addEventListener('input', () => {
    if (currentMode === 'sha256') processText(false);
  });

  // 页面加载时默认计算一次
  processText(false);
});
