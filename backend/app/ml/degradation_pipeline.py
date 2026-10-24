import numpy as np
import cv2
import random
import re

class AudioDegradationPipeline:
    """Simulates real-world audio degradations for stress testing."""
    
    @staticmethod
    def add_white_noise(audio: np.ndarray, target_snr_db: float) -> np.ndarray:
        """Adds white noise to achieve a specific Signal-to-Noise Ratio (SNR)."""
        signal_power = np.mean(audio**2)
        if signal_power == 0:
            signal_power = 1e-10
        target_noise_power = signal_power / (10 ** (target_snr_db / 10))
        noise = np.random.normal(0, np.sqrt(target_noise_power), audio.shape)
        noisy_audio = audio + noise
        # Normalize to prevent overflow if clip
        return np.clip(noisy_audio, -1.0, 1.0)
        
    @staticmethod
    def apply_clipping(audio: np.ndarray, threshold: float = 0.8) -> np.ndarray:
        """Simulates microphone clipping (e.g., loud gunshot)."""
        return np.clip(audio, -threshold, threshold)

class VideoDegradationPipeline:
    """Simulates real-world video/frame degradations for stress testing."""
    
    @staticmethod
    def downsample_and_compress(frame: np.ndarray, target_height: int = 360, quality: int = 15) -> np.ndarray:
        """Simulates low-resolution CCTV with heavy H.264 blockiness via JPEG proxy."""
        h, w = frame.shape[:2]
        aspect_ratio = w / h
        target_width = int(target_height * aspect_ratio)
        
        # Downsample
        low_res = cv2.resize(frame, (target_width, target_height), interpolation=cv2.INTER_LINEAR)
        
        # Compress
        encode_param = [cv2.IMWRITE_JPEG_QUALITY, quality]
        _, encimg = cv2.imencode('.jpg', low_res, encode_param)
        decimg = cv2.imdecode(encimg, 1)
        if decimg is None:
            return frame
        
        # Upsample back to original to simulate viewing a low-res feed on a high-res monitor
        return cv2.resize(decimg, (w, h), interpolation=cv2.INTER_LINEAR)

    @staticmethod
    def add_motion_blur(frame: np.ndarray, kernel_size: int = 15) -> np.ndarray:
        """Simulates motion blur."""
        kernel_motion_blur = np.zeros((kernel_size, kernel_size))
        kernel_motion_blur[int((kernel_size-1)/2), :] = np.ones(kernel_size)
        kernel_motion_blur = kernel_motion_blur / kernel_size
        return cv2.filter2D(frame, -1, kernel_motion_blur)

class TextDegradationPipeline:
    """Simulates OCR errors and text degradations."""
    
    @staticmethod
    def simulate_ocr_noise(text: str, error_rate: float = 0.05) -> str:
        """Randomly substitutes characters with common OCR mistakes."""
        ocr_mistakes = {'l': '1', '1': 'l', 'O': '0', '0': 'O', 'I': 'l', 'S': '5', '5': 'S'}
        result = []
        for char in text:
            if random.random() < error_rate and char in ocr_mistakes:
                result.append(ocr_mistakes[char])
            elif random.random() < (error_rate / 2) and char.isalpha():
                result.append(random.choice(['.', ',', ' ', ':', ';'])) # Random junk
            else:
                result.append(char)
        return "".join(result)

    @staticmethod
    def add_criminal_slang(text: str) -> str:
        """Simple substitution of common words with slang for testing."""
        slang_dict = {
            "gun": "iron",
            "money": "paper",
            "police": "feds",
            "drugs": "product"
        }
        words = text.split()
        for i, word in enumerate(words):
            clean_word = re.sub(r'[^\w\s]', '', word.lower())
            if clean_word in slang_dict:
                # Retain simple punctuation roughly
                words[i] = word.lower().replace(clean_word, slang_dict[clean_word])
        return " ".join(words)
