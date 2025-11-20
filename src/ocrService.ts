/**
 * OCR Service - Image to Text Extraction
 * Using OCR.space API (Free tier: 500 requests/day)
 */

export interface OCRResult {
  success: boolean
  text: string
  error?: string
}

/**
 * Extract text from image using OCR.space API
 * @param imageData - Base64 encoded image or image URL
 * @returns Extracted text from image
 */
export async function extractTextFromImage(imageData: string): Promise<OCRResult> {
  try {
    // OCR.space API endpoint
    const apiUrl = 'https://api.ocr.space/parse/image'
    
    // API Key: Using free helloworld key (limited but works)
    // For production, register at https://ocr.space/ocrapi and get your own key
    const apiKey = 'helloworld' // Free demo key with rate limits
    
    // Determine if input is URL or base64
    const isUrl = imageData.startsWith('http://') || imageData.startsWith('https://')
    
    // Prepare form data
    const formData = new FormData()
    
    if (isUrl) {
      formData.append('url', imageData)
    } else {
      // For base64, we need to convert it to blob
      // Remove data:image prefix if exists
      const base64Data = imageData.includes('base64,') 
        ? imageData.split('base64,')[1] 
        : imageData
      
      formData.append('base64Image', `data:image/png;base64,${base64Data}`)
    }
    
    // OCR settings
    formData.append('apikey', apiKey)
    formData.append('language', 'kor') // Korean language
    formData.append('isOverlayRequired', 'false')
    formData.append('detectOrientation', 'true')
    formData.append('scale', 'true')
    formData.append('OCREngine', '2') // Engine 2 supports Korean better
    
    // Make API request
    const response = await fetch(apiUrl, {
      method: 'POST',
      body: formData
    })
    
    if (!response.ok) {
      throw new Error(`OCR API request failed: ${response.status}`)
    }
    
    const result = await response.json()
    
    // Check if OCR was successful
    if (result.IsErroredOnProcessing) {
      return {
        success: false,
        text: '',
        error: result.ErrorMessage?.[0] || 'OCR processing failed'
      }
    }
    
    // Extract text from all parsed results
    const extractedText = result.ParsedResults
      ?.map((parsed: any) => parsed.ParsedText)
      .join('\n')
      .trim() || ''
    
    if (!extractedText) {
      return {
        success: false,
        text: '',
        error: 'No text found in image'
      }
    }
    
    return {
      success: true,
      text: extractedText
    }
  } catch (error) {
    console.error('OCR extraction error:', error)
    return {
      success: false,
      text: '',
      error: error instanceof Error ? error.message : 'Unknown OCR error'
    }
  }
}

/**
 * Process image upload and extract text
 * Supports both file upload and URL
 */
export async function processImageForAnalysis(
  imageFile?: File | null,
  imageUrl?: string
): Promise<OCRResult> {
  // Priority: imageFile > imageUrl
  if (imageFile) {
    // Convert file to base64
    try {
      const arrayBuffer = await imageFile.arrayBuffer()
      const base64 = Buffer.from(arrayBuffer).toString('base64')
      return await extractTextFromImage(base64)
    } catch (error) {
      return {
        success: false,
        text: '',
        error: 'Failed to process image file'
      }
    }
  } else if (imageUrl) {
    return await extractTextFromImage(imageUrl)
  } else {
    return {
      success: false,
      text: '',
      error: 'No image provided'
    }
  }
}
