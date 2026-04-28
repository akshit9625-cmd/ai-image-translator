import cv2
import numpy as np
import easyocr
import os
import requests
import json
from PIL import Image, ImageDraw, ImageFont
from deep_translator import GoogleTranslator
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class TranslatorEngine:
    def __init__(self):
        # 1. Initialize EasyOCR Reader
        try:
            self.reader = easyocr.Reader(['en', 'ja'], gpu=False)
            logger.info("EasyOCR initialized successfully for English and Japanese.")
        except Exception as e:
            logger.error(f"Error initializing EasyOCR: {e}")
            self.reader = None

        self.lang_map = {
            'en': 'English', 'fr': 'French', 'es': 'Spanish', 'de': 'German', 
            'it': 'Italian', 'pt': 'Portuguese', 'hi': 'Hindi', 'ja': 'Japanese', 
            'zh-cn': 'Chinese'
        }
        
        # Ollama configuration
        self.ollama_host = os.getenv("OLLAMA_HOST", "http://ollama:11434")
        self.model_name = "gemma2:2b"
        self._ensure_model_exists()

    def _ensure_model_exists(self):
        """Check if Gemma model exists in Ollama, pull if not."""
        try:
            # First, check if ollama is responsive
            resp = requests.get(f"{self.ollama_host}/api/tags", timeout=5)
            if resp.status_code == 200:
                models = [m['name'] for m in resp.json().get('models', [])]
                if self.model_name not in models and f"{self.model_name}:latest" not in models:
                    logger.info(f"Model {self.model_name} not found. Pulling...")
                    requests.post(f"{self.ollama_host}/api/pull", json={"name": self.model_name}, timeout=1)
                else:
                    logger.info(f"Model {self.model_name} is ready.")
        except Exception as e:
            logger.warning(f"Could not connect to Ollama yet: {e}. Will retry during first translation.")

    def _translate_texts(self, texts, target_lang):
        """Use Gemma 2 via Ollama with chunked processing for large images."""
        if not texts:
            return texts
        
        target_name = self.lang_map.get(target_lang, 'English')
        target_code = target_lang if target_lang != 'zh-cn' else 'zh'
        chunk_size = 15
        translated_results = []

        for i in range(0, len(texts), chunk_size):
            chunk = texts[i:i + chunk_size]
            combined_text = "\n---\n".join(chunk)
            
            prompt = f"""You are a professional translator. Translate the following list of text blocks from an image into {target_name}.
Maintain the original meaning and tone. Return ONLY the translated blocks separated by '---', matching the input order.
Do not add any explanations or preamble.

TEXT TO TRANSLATE:
{combined_text}

TRANSLATION:"""

            chunk_translated = None
            try:
                response = requests.post(
                    f"{self.ollama_host}/api/generate",
                    json={
                        "model": self.model_name,
                        "prompt": prompt,
                        "stream": False,
                        "options": {
                            "temperature": 0.3,
                            "top_p": 0.9,
                            "num_ctx": 4096
                        }
                    },
                    timeout=120
                )
                
                if response.status_code == 200:
                    translated_blob = response.json().get("response", "").strip()
                    parts = [t.strip() for t in translated_blob.split("---")]
                    
                    if len(parts) == len(chunk):
                        logger.info(f"Chunk {i//chunk_size + 1} Gemma translation successful.")
                        chunk_translated = parts
                    else:
                        logger.warning(f"Chunk {i//chunk_size + 1} size mismatch: got {len(parts)}, expected {len(chunk)}.")
            
            except Exception as e:
                logger.error(f"Chunk {i//chunk_size + 1} Gemma error: {e}")

            # Fallback for this specific chunk
            if not chunk_translated:
                try:
                    logger.info(f"Chunk {i//chunk_size + 1} falling back to Google.")
                    translator = GoogleTranslator(source='auto', target=target_code)
                    chunk_translated = translator.translate_batch(chunk)
                except Exception as e:
                    logger.error(f"Chunk {i//chunk_size + 1} Google fallback error: {e}")
                    chunk_translated = chunk # Final fallback: original text

            translated_results.extend(chunk_translated)

        return translated_results

    def wrap_text(self, text, font, max_width):
        lines = []
        words = text.split()
        while words:
            line = ''
            while words:
                test_line = (line + words[0] + ' ').strip()
                if hasattr(font, 'getbbox'):
                    bbox = font.getbbox(test_line)
                    w = bbox[2] - bbox[0]
                else:
                    w, _ = font.getsize(test_line)
                
                if w <= max_width or not line:
                    line = (line + words.pop(0) + ' ').strip()
                else:
                    break
            if line: lines.append(line)
        return lines

    def _get_font(self, target_lang, font_size):
        """Find a suitable font for the target language."""
        # Try to find a language-specific font
        font_dir = "/usr/share/fonts"
        
        # Mapping target languages to potential font name patterns
        lang_font_map = {
            'ja': ['NotoSansCJK', 'DroidSansFallback', 'Takao', 'IPAGothic'],
            'zh-cn': ['NotoSansCJK', 'DroidSansFallback', 'WenQuanYi'],
            'hi': ['Lohit-Devanagari', 'Samyak-Devanagari', 'Annapurna'],
        }
        
        patterns = lang_font_map.get(target_lang, [])
        
        # 1. Search for specific patterns
        for pattern in patterns:
            try:
                common_paths = [
                    f"{font_dir}/opentype/noto/NotoSansCJK-Regular.ttc",
                    f"{font_dir}/truetype/noto/NotoSansCJK-Regular.ttc",
                    f"{font_dir}/truetype/lohit-devanagari/Lohit-Devanagari.ttf",
                    f"{font_dir}/truetype/samyak/Samyak-Devanagari.ttf",
                ]
                for path in common_paths:
                    if pattern.lower() in path.lower() and os.path.exists(path):
                        logger.info(f"Selected font: {path}")
                        return ImageFont.truetype(path, font_size)
            except:
                continue

        # 2. Fallback to any available ttf if specific fails
        fallback_paths = [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
        ]
        
        for path in fallback_paths:
            if os.path.exists(path):
                try:
                    logger.info(f"Fallback font: {path}")
                    return ImageFont.truetype(path, font_size)
                except:
                    continue
        
        # 3. Last resort
        logger.warning("Using default PIL font (may not support CJK/Indic)")
        return ImageFont.load_default()

    def process_image(self, input_path, output_path, target_lang_code="fr"):
        image = cv2.imread(input_path)
        if image is None: raise ValueError("Could not load image")
            
        if self.reader is None: raise RuntimeError("OCR Reader not initialized")

        # 1. Preprocess for better OCR
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        denoised = cv2.bilateralFilter(gray, 9, 75, 75)
        
        results = self.reader.readtext(
            denoised, 
            paragraph=True,
            contrast_ths=0.1, 
            adjust_contrast=0.7, 
            width_ths=0.7, 
            height_ths=0.7,
            text_threshold=0.6,
            link_threshold=0.3
        )
        
        logger.info(f"OCR found {len(results)} blocks")
        
        if not results:
            cv2.imwrite(output_path, image)
            return []
            
        valid_results = [res for res in results if len(res[1].strip()) > 1]
        
        if not valid_results:
            cv2.imwrite(output_path, image)
            return []

        # 2. Texture-Aware Inpaint
        mask = np.zeros(image.shape[:2], dtype="uint8")
        gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        
        for (bbox, text) in valid_results:
            rect = cv2.boundingRect(np.array(bbox).astype(np.int32))
            x, y, w, h = rect
            roi_gray = gray[y:y+h, x:x+w]
            if roi_gray.size == 0: continue
            
            _, local_mask = cv2.threshold(roi_gray, 0, 255, cv2.THRESH_BINARY | cv2.THRESH_OTSU)
            white_pixels = cv2.countNonZero(local_mask)
            if white_pixels > (w * h) / 2:
                local_mask = cv2.bitwise_not(local_mask)
            
            local_mask = cv2.dilate(local_mask, np.ones((3, 3), np.uint8), iterations=1)
            mask[y:y+h, x:x+w] = cv2.bitwise_or(mask[y:y+h, x:x+w], local_mask)
        
        inpainted_img = cv2.inpaint(image, mask, 3, cv2.INPAINT_NS)
        
        # 3. Translate
        original_texts = [res[1] for res in valid_results]
        translated_texts = self._translate_texts(original_texts, target_lang_code)
        logger.info(f"Original: {original_texts}")
        logger.info(f"Translated: {translated_texts}")
        
        pil_img = Image.fromarray(cv2.cvtColor(inpainted_img, cv2.COLOR_BGR2RGB))
        draw = ImageDraw.Draw(pil_img)
        text_color = (255, 255, 255)
        stroke_fill = (0, 0, 0)
        
        for i, (bbox, text) in enumerate(valid_results):
            translated = translated_texts[i]
            top_left = tuple(map(int, bbox[0]))
            top_right = tuple(map(int, bbox[1]))
            bottom_left = tuple(map(int, bbox[3]))
            
            box_width = int(np.sqrt((top_right[0]-top_left[0])**2 + (top_right[1]-top_left[1])**2))
            box_height = int(np.sqrt((bottom_left[0]-top_left[0])**2 + (bottom_left[1]-top_left[1])**2))
            
            font_size = max(10, int(box_height * 0.7))
            
            # Use dynamic font loading
            font = self._get_font(target_lang_code, font_size)
            
            while font_size > 6:
                wrapped_lines = self.wrap_text(translated, font, box_width)
                th = 0
                max_line_w = 0
                for line in wrapped_lines:
                    if hasattr(font, 'getbbox'):
                        b = font.getbbox(line)
                        lw, lh = b[2]-b[0], b[3]-b[1]
                    else:
                        lw, lh = font.getsize(line)
                        th += lh + max(2, int(font_size * 0.25))
                        max_line_w = max(max_line_w, lw)

                        if th <= box_height and max_line_w <= box_width:
                            break
                        font_size -= 1
                        font = self._get_font(target_lang_code, font_size)

                curr_y = top_left[1] + (box_height - th) // 2
                stroke_width = max(1, font_size // 15)

                for line in wrapped_lines:
                    if hasattr(font, 'getbbox'):
                        b = font.getbbox(line)
                        lw, lh = b[2]-b[0], b[3]-b[1]
                    else:
                        lw, lh = font.getsize(line)
                    
                    curr_x = top_left[0] + (box_width - lw) // 2
                    draw.text((curr_x, curr_y), line, font=font, fill=text_color, 
                              stroke_width=stroke_width, stroke_fill=stroke_fill)
                    curr_y += lh + max(2, int(font_size * 0.25))

        pil_img.save(output_path)
        return results
