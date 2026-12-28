param([string]$we, [string]$wy)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Media.Transcoding.MediaTranscoder,Windows.Media.Transcoding,ContentType=WindowsRuntime] | Out-Null
[Windows.Media.MediaProperties.MediaEncodingProfile,Windows.Media.MediaProperties,ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime] | Out-Null
$m = [System.WindowsRuntimeSystemExtensions].GetMethods()
$asT = ($m | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asP = ($m | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]
function Wait-Op($o, $t) { $k = $asT.MakeGenericMethod($t).Invoke($null, @($o)); $k.Wait(); $k.Result }
$f = Get-ChildItem $we -Filter *.wav
$d = Wait-Op ([Windows.Storage.StorageFolder,Windows.Storage,ContentType=WindowsRuntime]::GetFolderFromPathAsync($wy)) ([Windows.Storage.StorageFolder])
foreach ($p in $f) {
  $s = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($p.FullName)) ([Windows.Storage.StorageFile])
  $c = Wait-Op ($d.CreateFileAsync($p.BaseName + '.m4a', [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
  $q = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateM4a([Windows.Media.MediaProperties.AudioEncodingQuality]::Medium)
  $q.Audio = [Windows.Media.MediaProperties.AudioEncodingProperties]::CreateAac(44100, 2, 128000)
  $t = New-Object Windows.Media.Transcoding.MediaTranscoder
  $r = Wait-Op ($t.PrepareFileTranscodeAsync($s, $c, $q)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
  if (-not $r.CanTranscode) { "NIE $($p.Name) $($r.FailureReason)"; continue }
  $k = $asP.MakeGenericMethod([double]).Invoke($null, @($r.TranscodeAsync())); $k.Wait(); "$($p.BaseName) $((Get-Item (Join-Path $wy ($p.BaseName + '.m4a'))).Length)"
}
