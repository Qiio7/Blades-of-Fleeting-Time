
Add-Type -AssemblyName System.Runtime.WindowsRuntime
 = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { .Name -eq 'AsTask' -and .GetParameters().Count -eq 1 -and .GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation1' })[0]
Function Await(, ) {
     = .MakeGenericMethod()
     = .Invoke(, @())
    .Wait(-1) | Out-Null
    .Result
}
[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
 = [Windows.Globalization.Language]::new('zh-Hans-CN')
 = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage()
 = 'C:/Users/Qiio7/.gemini/antigravity/brain/af38e49b-f1cb-469a-afeb-6d1897c099dc/scratch/qq_slices'
 = 'C:/Users/Qiio7/.gemini/antigravity/brain/af38e49b-f1cb-469a-afeb-6d1897c099dc/scratch/qq_ocr.txt'
 = [System.Text.StringBuilder]::new()
Get-ChildItem  -Filter '*.jpg' | Sort-Object Name | ForEach-Object {
     = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync(.FullName)) ([Windows.Storage.StorageFile])
     = Await (.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
     = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync()) ([Windows.Graphics.Imaging.BitmapDecoder])
     = Await (.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
     = Await (.RecognizeAsync()) ([Windows.Media.Ocr.OcrResult])
    [void].AppendLine('=== ' + .Name + ' ===')
    foreach ( in .Lines) { [void].AppendLine(.Text) }
    .Dispose(); .Dispose()
}
[System.IO.File]::WriteAllText(, .ToString(), [System.Text.Encoding]::UTF8)
Write-Output 'OCR_DONE'
