@echo off
echo Compiling Cricket Auction System...
if not exist obj mkdir obj
gcc -Iinclude src/*.c -o auction_system.exe
if %errorlevel% neq 0 (
    echo Compilation failed!
    pause
    exit /b %errorlevel%
)
echo Build Successful! Run it using: .\auction_system.exe
