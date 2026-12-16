<#
  Registers the Arqus template library as an Office template library, so the
  Arqus Word and PowerPoint templates show up for everyone under File > New
  (the "Arqus" tab in the desktop apps, and "Office Template Library" on the
  PowerPoint for the web start page).

  Do the steps in README.md first: the site, the "Everyone except external
  users" visitors, and the library with the templates uploaded.

  Run it in Windows PowerShell 5.1 (not PowerShell 7), as a SharePoint
  Administrator:
      powershell -ExecutionPolicy Bypass -File .\Register-ArqusTemplates.ps1

  Allow up to 24 hours for the templates to appear in the desktop apps.
#>
param(
  [string]$AdminUrl     = "https://arqusaerospace-admin.sharepoint.com",
  [string]$LibraryUrl   = "https://arqusaerospace.sharepoint.com/sites/brand/Templates",
  [string]$ThumbnailUrl = "https://arqusaerospace.sharepoint.com/sites/brand/Templates/arqus-templates-thumbnail.jpg"
)
$ErrorActionPreference = "Stop"

if (-not (Get-Module -ListAvailable Microsoft.Online.SharePoint.PowerShell)) {
  Write-Host "Installing the SharePoint Online Management Shell for this user..."
  Install-Module Microsoft.Online.SharePoint.PowerShell -Scope CurrentUser -Force
}
Import-Module Microsoft.Online.SharePoint.PowerShell -DisableNameChecking

Write-Host "Signing in to $AdminUrl (a SharePoint Administrator account is needed)..."
Connect-SPOService -Url $AdminUrl

try {
  # OfficeTemplateLibrary: shown in the template pickers of the Office apps.
  # No -CdnType: SharePoint then uses its private CDN, which is the default.
  Add-SPOOrgAssetsLibrary -LibraryUrl $LibraryUrl -ThumbnailUrl $ThumbnailUrl -OrgAssetType OfficeTemplateLibrary
  Write-Host "Registered $LibraryUrl as the Arqus Office template library."
} catch {
  # Running it a second time lands here too; the list below shows whether it is registered.
  Write-Warning "Add-SPOOrgAssetsLibrary: $($_.Exception.Message)"
}

Write-Host "`nOrganization asset libraries now registered:"
Get-SPOOrgAssetsLibrary | Format-List
Write-Host "Templates can take up to 24 hours to appear in Word and PowerPoint."
