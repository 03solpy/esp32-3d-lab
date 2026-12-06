Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
launcherPath = scriptDir & "\esp32-3d-lab\launcher\launch-app.mjs"

' Run Node silently (window style 0 = hidden) so no console window flashes
shell.Run "node """ & launcherPath & """", 0, False
