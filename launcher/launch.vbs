' تشغيل البرنامج بدون نافذة سوداء.
' بيستخدم نسخة Node المحمولة اللي جوه مجلد node، ولو مش موجودة بيستخدم Node اللي على الجهاز.
Option Explicit

Dim shell, fso, base, nodeExe, command
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

base = fso.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = base

nodeExe = base & "\node\node.exe"
If Not fso.FileExists(nodeExe) Then nodeExe = "node.exe"

command = """" & nodeExe & """ """ & base & "\app\server.js"""
shell.Run command, 0, False
