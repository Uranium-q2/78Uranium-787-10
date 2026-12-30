# Glosnosc samej gry (szczyt co 0,1 s, czas unix w ms) przez 25 s. powershell -NoProfile -ExecutionPolicy Bypass -File narzedzia/glosnosc.ps1
param([string]$plik)
Add-Type @'
using System;using System.Runtime.InteropServices;using System.Collections.Generic;
[ComImport,Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class MMDE{}
[InterfaceType(ComInterfaceType.InterfaceIsIUnknown),Guid("A95664D2-9614-4F35-A746-DE8DB63617E6")] interface IEnum{int EnumAudioEndpoints(int f,int m,out IColl c);int GetDefault(int f,int r,out IDev d);}
[InterfaceType(ComInterfaceType.InterfaceIsIUnknown),Guid("0BD7A1BE-7A1A-44DB-8397-CC5392387B5E")] interface IColl{int GetCount(out int n);int Item(int i,out IDev d);}
[InterfaceType(ComInterfaceType.InterfaceIsIUnknown),Guid("D666063F-1587-4E43-81F1-B948E807363F")] interface IDev{int Activate(ref Guid g,int c,IntPtr p,[MarshalAs(UnmanagedType.IUnknown)]out object o);}
[InterfaceType(ComInterfaceType.InterfaceIsIUnknown),Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F")] interface IMgr{int a();int b();int GetEnum(out ISE e);}
[InterfaceType(ComInterfaceType.InterfaceIsIUnknown),Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8")] interface ISE{int GetCount(out int n);int Get(int i,[MarshalAs(UnmanagedType.IUnknown)]out object s);}
[InterfaceType(ComInterfaceType.InterfaceIsIUnknown),Guid("bfb7ff88-7239-4fc9-8fa2-07c950be9c6d")] interface IS2{int a();int b();int c();int d();int e();int f();int g();int h();int i();int j();int k();int GetPid(out uint p);}
[InterfaceType(ComInterfaceType.InterfaceIsIUnknown),Guid("C02216F6-8C67-4B5B-9D00-D008E73E0064")] interface IMeter{int GetPeak(out float p);}
public class Glos{ static List<object> l=new List<object>();
 public static int Start(uint pid){IColl c;((IEnum)(object)new MMDE()).EnumAudioEndpoints(0,1,out c);int n;c.GetCount(out n);for(int i=0;i<n;i++){IDev d;c.Item(i,out d);Guid g=typeof(IMgr).GUID;object o;d.Activate(ref g,23,IntPtr.Zero,out o);ISE e;((IMgr)o).GetEnum(out e);int k;e.GetCount(out k);for(int j=0;j<k;j++){object s;e.Get(j,out s);uint p;((IS2)s).GetPid(out p);if(p==pid)l.Add(s);}}return l.Count;}
 public static string Peak(){var r="";foreach(var s in l){float p;((IMeter)s).GetPeak(out p);r+=p.ToString("0.0000",System.Globalization.CultureInfo.InvariantCulture)+" ";}return r;}}
'@
$id=(Get-Process FlightSimulator2024 -ErrorAction SilentlyContinue | Select-Object -First 1).Id
if(!$id){$id=(Get-Process | Where-Object {$_.ProcessName -like 'FlightSimulator*'} | Select-Object -First 1).Id}
"pid $id sesje $([Glos]::Start([uint32]$id))"
$t=[Diagnostics.Stopwatch]::StartNew()
while($t.ElapsedMilliseconds -lt 25000){ "$([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()) $([Glos]::Peak())"; Start-Sleep -Milliseconds 100 }
