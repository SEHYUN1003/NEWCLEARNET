/**
 * Web Crawler Service - Extract text from web pages
 * For dark pattern analysis from URLs
 */

export interface CrawlResult {
  success: boolean
  text: string
  title?: string
  error?: string
}

/**
 * Fetch and extract text content from a URL
 * @param url - The URL to crawl
 * @returns Extracted text content
 */
export async function extractTextFromUrl(url: string): Promise<CrawlResult> {
  try {
    // Validate URL
    const urlObj = new URL(url)
    if (!urlObj.protocol.startsWith('http')) {
      return {
        success: false,
        text: '',
        error: 'Only HTTP/HTTPS URLs are supported'
      }
    }

    // Fetch the page
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
      },
      // Add timeout
      signal: AbortSignal.timeout(10000), // 10 seconds timeout
    })

    if (!response.ok) {
      return {
        success: false,
        text: '',
        error: `Failed to fetch URL: ${response.status} ${response.statusText}`
      }
    }

    const html = await response.text()
    
    // Extract text from HTML
    const extractedText = extractTextFromHtml(html)
    
    // Extract title
    const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/i)
    const title = titleMatch ? titleMatch[1].trim() : undefined

    if (!extractedText || extractedText.length < 10) {
      return {
        success: false,
        text: '',
        error: 'No meaningful text content found on the page'
      }
    }

    return {
      success: true,
      text: extractedText,
      title
    }
  } catch (error) {
    console.error('Web crawling error:', error)
    
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        return {
          success: false,
          text: '',
          error: 'Request timeout (10 seconds exceeded)'
        }
      }
      return {
        success: false,
        text: '',
        error: error.message
      }
    }
    
    return {
      success: false,
      text: '',
      error: 'Unknown crawling error'
    }
  }
}

/**
 * Extract readable text from HTML
 * Removes scripts, styles, and HTML tags
 */
function extractTextFromHtml(html: string): string {
  // Remove script tags and their content
  let text = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ' ')
  
  // Remove style tags and their content
  text = text.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, ' ')
  
  // Remove HTML comments
  text = text.replace(/<!--[\s\S]*?-->/g, ' ')
  
  // Remove all HTML tags but keep their content
  text = text.replace(/<[^>]+>/g, ' ')
  
  // Decode common HTML entities
  text = text.replace(/&nbsp;/g, ' ')
  text = text.replace(/&lt;/g, '<')
  text = text.replace(/&gt;/g, '>')
  text = text.replace(/&amp;/g, '&')
  text = text.replace(/&quot;/g, '"')
  text = text.replace(/&#39;/g, "'")
  text = text.replace(/&apos;/g, "'")
  
  // Replace multiple whitespaces with single space
  text = text.replace(/\s+/g, ' ')
  
  // Trim
  text = text.trim()
  
  // Limit length to avoid too much data (max 50KB)
  if (text.length > 50000) {
    text = text.substring(0, 50000) + '...'
  }
  
  return text
}

/**
 * Quick check if URL is accessible
 */
export async function isUrlAccessible(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000)
    })
    return response.ok
  } catch {
    return false
  }
}
