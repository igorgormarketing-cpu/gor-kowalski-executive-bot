Set WshShell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
WshShell.CurrentDirectory = "C:\Users\igorg\GOR_WORKSPACE\03_בוטים_ואוטומציות_AI\GOR_EXECUTIVE_WHATSAPP_ASSISTANT"

nodeExe = "node"
If fso.FileExists("C:\Program Files\nodejs\node.exe") Then
    nodeExe = """C:\Program Files\nodejs\node.exe"""
ElseIf fso.FileExists("C:\Users\igorg\AppData\Local\ms-playwright-go\1.57.0\node.exe") Then
    nodeExe = """C:\Users\igorg\AppData\Local\ms-playwright-go\1.57.0\node.exe"""
End If

WshShell.Run nodeExe & " supervisor.js", 0, False
