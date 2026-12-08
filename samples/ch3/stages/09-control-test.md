# Stage 09-control 测试

预期退出码：`a=3  b=3  c=5`。

```powershell
cd samples/ch3/stages
foreach ($p in 'a_text','b_eval','c_table') {
  gcc -O0 -o "09-control/$p.exe" "09-control/$p.c"
  & "09-control/$p.exe"
  "09-control/$p = $LASTEXITCODE"
}
```
