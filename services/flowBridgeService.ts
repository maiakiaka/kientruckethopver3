import type { SourceImage } from '../types';

// Chrome Extension ID đã được cài qua thư mục 2.3.9.0_0.
// Extension phải được cấp phép "externally_connectable" cho "http://localhost:5173/*"
export const EXTENSION_ID = 'fnmijgmnjpealnnadjpjilaanhhambeb';

/**
 * Gửi prompt và hình ảnh trực tiếp qua Extension Bridge
 */
export const sendToGoogleFlow = async (
  sourceImage: SourceImage,
  resultImage: string,
  prompt: string,
  metadata: any
) => {
  return new Promise((resolve, reject) => {
    // 1. Kiểm tra môi trường Chrome Extension API có khả dụng không
    // @ts-ignore
    if (typeof chrome === 'undefined' || !chrome.runtime || !chrome.runtime.sendMessage) {
        alert("⚠️ Không tìm thấy Chrome Extension API! Vui lòng cài đặt Extension AUTO FLOW và F5 lại trang.");
        resolve(false);
        return;
    }

    // 2. Chuẩn bị dữ liệu gửi (base64 image, prompt, metadata)
    const payload = {
      image: resultImage || `data:${sourceImage.mimeType};base64,${sourceImage.base64}`,
      sourceImage: `data:${sourceImage.mimeType};base64,${sourceImage.base64}`,
      mimeType: sourceImage.mimeType,
      prompt: prompt,
      metadata: metadata,
      timestamp: Date.now()
    };

    // 3. Gửi thông điệp tới Extension (Background script sẽ lưu vào chrome.storage.local)
    // @ts-ignore
    chrome.runtime.sendMessage(
      EXTENSION_ID,
      { type: 'AUTOFLOW_BRIDGE_DATA', data: payload },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error("Chrome extension error:", chrome.runtime.lastError);
          // Fallback: nếu gọi bằng extensionID cứng bị lỗi thì thử dùng postMessage cơ bản hoặc báo lỗi
          alert(`⚠️ Không kết nối được Extension. ID: ${EXTENSION_ID}\nLý do: ${chrome.runtime.lastError.message}`);
          resolve(false);
          return;
        }

        if (response && response.success) {
          console.log("✅ Gửi dữ liệu tới Google Flow thành công!");
          
          // Mở tab Google Flow hoặc focus tab nếu đã mở
          window.open('https://labs.google.com/flow', '_blank');
          resolve(true);
        } else {
          resolve(false);
        }
      }
    );
  });
};
