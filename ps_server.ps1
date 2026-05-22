$port = 3000
$root = "c:\Users\Admin\OneDrive\Desktop\Hero section"
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "Server started on http://localhost:$port"

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response

    $path = $request.Url.LocalPath
    if ($path -eq "/") { $path = "/index.html" }
    
    # Decode URL (e.g., %20 to space)
    $path = [System.Uri]::UnescapeDataString($path)
    $localPath = Join-Path $root $path.Replace("/", "\")
    
    if (Test-Path $localPath -PathType Leaf) {
        $ext = [System.IO.Path]::GetExtension($localPath).ToLower()
        $contentType = "application/octet-stream"
        switch ($ext) {
            ".html" { $contentType = "text/html" }
            ".css"  { $contentType = "text/css" }
            ".js"   { $contentType = "application/javascript" }
            ".png"  { $contentType = "image/png" }
            ".jpg"  { $contentType = "image/jpeg" }
            ".jpeg" { $contentType = "image/jpeg" }
            ".gif"  { $contentType = "image/gif" }
            ".svg"  { $contentType = "image/svg+xml" }
            ".webp" { $contentType = "image/webp" }
            ".woff" { $contentType = "font/woff" }
            ".woff2"{ $contentType = "font/woff2" }
            ".ttf"  { $contentType = "font/ttf" }
        }
        $response.ContentType = $contentType
        
        try {
            $stream = [System.IO.File]::OpenRead($localPath)
            $response.ContentLength64 = $stream.Length
            $stream.CopyTo($response.OutputStream)
            $stream.Close()
        } catch {
            $response.StatusCode = 500
        }
    } else {
        $response.StatusCode = 404
    }
    $response.Close()
}
