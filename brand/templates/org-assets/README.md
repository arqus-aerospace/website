# Arqus templates for everyone (SharePoint organization assets library)

When this is set up, every Arqus employee sees the Arqus templates when they
create a new file:

| App | Where the templates appear |
| --- | --- |
| Word, PowerPoint (desktop, Microsoft 365 Apps 2002 or later) | File › New › the **Arqus** tab |
| PowerPoint for the web (Office 365 E3/E5 licence) | Start page › **Office Template Library** |
| Word for the web | Not supported by Microsoft |

Existing documents keep their own template. This changes what new files start from.

## What is in this folder

| File | Goes to |
| --- | --- |
| `Arqus Document.dotx` | the Templates library (the file name is the name people see) |
| `Arqus Presentation.potx` | the Templates library |
| `arqus-templates-thumbnail.jpg` | the Templates library (the card image of the Arqus tab) |
| `Register-ArqusTemplates.ps1` | run once by a SharePoint Administrator |

## Steps

1. **Create the site.** SharePoint start page › Create site › Communication site.
   Name it `Brand`, so its address is `https://arqusaerospace.sharepoint.com/sites/brand`.
   (Any site works; if you use another, change the URLs at the top of the script.)
2. **Let everyone read it.** On the site: Settings (gear) › Site permissions ›
   Share site only › add **Everyone except external users** with **Read**.
   Microsoft requires this, or the templates do not show up for people.
   Add the people who will maintain the templates as Members or Owners.
3. **Create the library.** On the site: New › Document library › name it `Templates`
   (address `.../sites/brand/Templates`).
4. **Upload** the two templates and the thumbnail from this folder into that library.
   Put them at the top of the library: folders are not supported.
5. **Register it.** A SharePoint Administrator runs, from this folder, in Windows PowerShell:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\Register-ArqusTemplates.ps1
   ```

   It installs the SharePoint Online Management Shell if needed, asks you to sign in,
   and registers the library (`Add-SPOOrgAssetsLibrary -OrgAssetType OfficeTemplateLibrary`).
6. **Wait.** It can take up to 24 hours before the Arqus tab appears in Word and PowerPoint.

## Updating a template later

Upload the new version over the old file in the same library, with the same name.
No new registration is needed. Rebuild the files with `docx.cjs` and `pptx.cjs`
in `brand/templates` first.

## Undo

```powershell
Remove-SPOOrgAssetsLibrary -LibraryUrl "https://arqusaerospace.sharepoint.com/sites/brand/Templates"
```

Source: Microsoft, "Create an organization assets library"
(learn.microsoft.com/sharepoint/organization-assets-library).
