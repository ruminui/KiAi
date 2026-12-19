$cert = New-SelfSignedCertificate -DnsName 'KiAi' -CertStoreLocation 'Cert:\CurrentUser\My' -KeyUsage 'DigitalSignature' -KeyAlgorithm RSA -KeyLength 2048 -NotAfter (Get-Date).AddYears(1) -Subject 'CN=KiAi' -TextExtension @('2.5.29.37={text}1.3.6.1.5.5.7.3.3')
Write-Host "Certificate created with Thumbprint: $($cert.Thumbprint)"
$cert.Thumbprint | Out-File -FilePath "cert_thumbprint.txt"