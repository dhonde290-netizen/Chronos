import numpy as np
from backend.app.ml.degradation_pipeline import AudioDegradationPipeline, VideoDegradationPipeline, TextDegradationPipeline

def test_audio_degradation_noise() -> None:
    # Generate 1 second of silence
    audio = np.zeros(16000)
    # Adding noise should make it non-zero
    noisy_audio = AudioDegradationPipeline.add_white_noise(audio, target_snr_db=10)
    assert np.any(noisy_audio != 0), "Audio should contain noise"
    
def test_audio_degradation_clipping() -> None:
    # Generate sine wave
    t = np.linspace(0, 1, 16000)
    audio = np.sin(2 * np.pi * 440 * t) # 440Hz sine wave, peaks at 1.0 and -1.0
    clipped = AudioDegradationPipeline.apply_clipping(audio, threshold=0.5)
    assert np.max(clipped) <= 0.5, "Audio should be clipped to 0.5"
    assert np.min(clipped) >= -0.5, "Audio should be clipped to -0.5"

def test_video_degradation_compression() -> None:
    # Create a 640x480 dummy frame (gradient)
    frame = np.zeros((480, 640, 3), dtype=np.uint8)
    for i in range(480):
        frame[i, :, :] = i % 255
        
    degraded = VideoDegradationPipeline.downsample_and_compress(frame, target_height=120, quality=5)
    assert degraded.shape == (480, 640, 3), "Output shape should match input shape"
    assert not np.array_equal(frame, degraded), "Degraded frame should differ from original"

def test_text_degradation_ocr() -> None:
    text = "The suspect had a gun and demanded money."
    degraded = TextDegradationPipeline.simulate_ocr_noise(text, error_rate=1.0) # force errors
    assert text != degraded, "Text should contain OCR noise"

def test_text_degradation_slang() -> None:
    text = "The suspect had a gun and demanded money."
    slang = TextDegradationPipeline.add_criminal_slang(text)
    assert "iron" in slang, "Should contain slang replacement"
    assert "paper" in slang, "Should contain slang replacement"
