$port = 8080
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "Server running at http://localhost:$port/"

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $response = $context.Response
        
        $requestPath = $context.Request.Url.LocalPath
        if ($requestPath -eq "/") { $requestPath = "/index.html" }
        
        $filePath = Join-Path -Path $PWD -ChildPath $requestPath
        
        if (Test-Path -LiteralPath $filePath -PathType Leaf) {
            $content = [System.IO.File]::ReadAllBytes($filePath)
            
            # Simple MIME types
            if ($filePath -match "\.html$") { $response.ContentType = "text/html" }
            elseif ($filePath -match "\.css$") { $response.ContentType = "text/css" }
            elseif ($filePath -match "\.js$") { $response.ContentType = "application/javascript" }
            elseif ($filePath -match "\.jpe?g$") { $response.ContentType = "image/jpeg" }
            elseif ($filePath -match "\.png$") { $response.ContentType = "image/png" }
            elseif ($filePath -match "\.svg$") { $response.ContentType = "image/svg+xml" }
            elseif ($filePath -match "\.webp$") { $response.ContentType = "image/webp" }
            elseif ($filePath -match "\.mp4$") { $response.ContentType = "video/mp4" }
            elseif ($filePath -match "\.ttf$") { $response.ContentType = "font/ttf" }
            elseif ($filePath -match "\.woff2?$") { $response.ContentType = "font/woff2" }
            
            $response.ContentLength64 = $content.Length
            $response.OutputStream.Write($content, 0, $content.Length)
            $response.StatusCode = 200
        } else {
            $response.StatusCode = 404
        }
        $response.Close()
    }
} finally {
    $listener.Stop()
}
