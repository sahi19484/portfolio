param(
  [string]$BaseUrl = "http://localhost:8888"
)

$ErrorActionPreference = "Stop"

function Assert-Equal([object]$Actual, [object]$Expected, [string]$Message) {
  if ($Actual -ne $Expected) { throw "$Message. Expected '$Expected', got '$Actual'." }
}

function Get-Response([string]$Path, [string]$Accept = "text/html") {
  try {
    return Invoke-WebRequest -Uri "$BaseUrl$Path" -Headers @{ Accept = $Accept } -UseBasicParsing
  } catch {
    if ($_.Exception.Response) { return $_.Exception.Response }
    throw
  }
}

$missing = Get-Response "/agent-test-path-that-does-not-exist"
Assert-Equal ([int]$missing.StatusCode) 404 "Unknown paths must return HTTP 404"

$markdown = Get-Response "/about.html" "text/markdown"
Assert-Equal $markdown.StatusCode 200 "Markdown negotiation must preserve the page status"
Assert-Equal $markdown.Headers["Content-Type"] "text/markdown; charset=utf-8" "Markdown requests must return text/markdown"
if ($markdown.Headers["Vary"] -notmatch "Accept" -or $markdown.Headers["Vary"] -notmatch "Accept-Encoding") { throw "Markdown responses must vary on Accept and Accept-Encoding." }
if ($markdown.Content -notmatch "^# About Sahil Mungara") { throw "Markdown response must contain the negotiated document." }

$missingMarkdown = Get-Response "/agent-test-path-that-does-not-exist" "text/markdown"
Assert-Equal ([int]$missingMarkdown.StatusCode) 404 "Unknown markdown paths must return HTTP 404"
Assert-Equal $missingMarkdown.Headers["Content-Type"] "text/markdown; charset=utf-8" "Unknown markdown paths must return markdown"
if ($missingMarkdown.Content -notmatch "sitemap.xml") { throw "Markdown 404 must point agents to the sitemap." }

foreach ($path in @("/llms.txt", "/ai-reference.txt", "/privacy.html", "/contact.html", "/developer.html", "/sitemap.xml")) {
  $response = Get-Response $path
  Assert-Equal $response.StatusCode 200 "$path must be publicly reachable"
}

Write-Output "Agent readiness checks passed for $BaseUrl"