@echo off
REM MOSAIC-Guard Windows 서비스 제거 스크립트
REM 관리자 권한으로 실행 필요
where nssm >nul 2>&1
if %errorlevel% neq 0 (
    if exist "%~dp0\..\tools\nssm.exe" (set NSSM=%~dp0\..\tools\nssm.exe) else (echo NSSM 없음 & pause & exit /b 1)
) else (set NSSM=nssm)

echo MOSAIC-Guard 서비스를 제거합니다...
%NSSM% stop   MosaicGuardDashboard
%NSSM% remove MosaicGuardDashboard confirm
%NSSM% stop   MosaicGuardEngine
%NSSM% remove MosaicGuardEngine confirm
echo 서비스 제거 완료.
pause
