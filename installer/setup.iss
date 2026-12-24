; ملف Inno Setup لبناء مثبّت ويندوز للبرنامج.
; محتاج Inno Setup 6: https://jrsoftware.org/isdl.php
;
; قبل ما تبني:
;   1. حمّل نسخة Node المحمولة لويندوز (win-x64) وفكّها في مجلد node\ جنب الملف ده.
;      ده اللي بيخلي البرنامج يشتغل على جهاز مفيهوش Node.
;   2. حط ملفات برنامجك في app\public\.
;   3. افتح الملف ده في Inno Setup واضغط Compile.
;
; الناتج: Output\3M-Setup.exe

#define AppName "برنامج 3M"
#define AppVersion "1.0.0"
#define AppPublisher "3M"
#define AppExe "launch.vbs"

[Setup]
AppId={{8E1C2F44-3B7A-4C1E-9A21-3M0000000001}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher={#AppPublisher}
DefaultDirName={autopf}\3M App
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
OutputDir=Output
OutputBaseFilename=3M-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=lowest
ArchitecturesInstallIn64BitMode=x64compatible
UninstallDisplayIcon={app}\launch.vbs

[Languages]
Name: "arabic"; MessagesFile: "compiler:Languages\Arabic.isl"

[Tasks]
Name: "desktopicon"; Description: "إنشاء أيقونة على سطح المكتب"; GroupDescription: "اختياري:"

[Files]
; ملفات البرنامج
Source: "app\*"; DestDir: "{app}\app"; Flags: recursesubdirs createallsubdirs ignoreversion
; المشغّل
Source: "launcher\launch.vbs"; DestDir: "{app}"; Flags: ignoreversion
Source: "launcher\launch.bat"; DestDir: "{app}"; Flags: ignoreversion
; نسخة Node المحمولة (لو حطيتها)
Source: "node\*"; DestDir: "{app}\node"; Flags: recursesubdirs createallsubdirs ignoreversion skipifsourcedoesntexist
; الملفات المشتركة
Source: "lib\*"; DestDir: "{app}\lib"; Flags: recursesubdirs createallsubdirs ignoreversion

[Icons]
Name: "{group}\{#AppName}"; Filename: "{app}\{#AppExe}"
Name: "{group}\إلغاء التنصيب"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\{#AppExe}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#AppExe}"; Description: "تشغيل البرنامج الآن"; Flags: postinstall shellexec nowait

[UninstallDelete]
; قاعدة البيانات المحلية بتفضل بعد إلغاء التنصيب، عشان بيانات المحل متضيعش.
; لو عايز تمسحها، شيل علامة التعليق عن السطر اللي بعده.
; Type: filesandordirs; Name: "{app}\app\public\data"
