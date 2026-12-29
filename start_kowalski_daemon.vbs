Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\Users\igorg\GOR_WORKSPACE\03_בוטים_ואוטומציות_AI\GOR_EXECUTIVE_WHATSAPP_ASSISTANT"
WshShell.Run "cmd /c node bot.js", 0, False
