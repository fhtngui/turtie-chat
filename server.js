const http = require('http');
const crypto = require('crypto');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 3000;

const HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>实时状态聊天室</title>
<style>
:root{--bg:#0f0f1a;--panel:#1a1a2e;--panel-2:#16213e;--border:#2a2a4a;--text:#e6e6f0;--muted:#8a8aa8;--accent:#e94560;--accent-2:#4a7dff;--green:#3ddc84;--yellow:#ffc857;--hp:#e94560;--mp:#4a7dff;--hunger:#ff9f43;--thirst:#22d3ee}
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;background:var(--bg);color:var(--text);overflow:hidden}
#login{height:100%;display:flex;align-items:center;justify-content:center;padding:20px}
.card{width:100%;max-width:380px;background:var(--panel);border:1px solid var(--border);border-radius:16px;padding:28px 24px;box-shadow:0 10px 40px rgba(0,0,0,.4)}
.card h1{font-size:22px;margin-bottom:6px;text-align:center}
.card p.sub{text-align:center;color:var(--muted);font-size:13px;margin-bottom:22px}
.field{margin-bottom:14px}
.field label{display:block;font-size:13px;color:var(--muted);margin-bottom:6px}
.field input,.field select{width:100%;padding:11px 12px;background:var(--bg);border:1px solid var(--border);border-radius:10px;color:var(--text);font-size:15px;outline:none}
.field input:focus,.field select:focus{border-color:var(--accent-2)}
.row{display:flex;gap:8px}
.row input{flex:1}
button{cursor:pointer;border:none;border-radius:10px;font-size:15px;font-family:inherit}
button:active{opacity:.8}
.btn-primary{width:100%;padding:13px;background:var(--accent);color:#fff;font-weight:600;margin-top:8px}
.btn-ghost{padding:11px 14px;background:var(--panel-2);color:var(--text);border:1px solid var(--border);white-space:nowrap}
#app{height:100%;display:flex;flex-direction:column}
.topbar{display:flex;align-items:center;gap:8px;padding:10px 12px;background:var(--panel);border-bottom:1px solid var(--border);flex-shrink:0}
.topbar .room{font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.topbar .badge{font-size:11px;padding:3px 8px;border-radius:999px;background:var(--panel-2);color:var(--muted);border:1px solid var(--border);cursor:pointer;user-select:none;flex-shrink:0}
.topbar .badge.host{background:rgba(233,69,96,.15);color:var(--accent);border-color:rgba(233,69,96,.3)}
.topbar .spacer{flex:1}
.topbar .btn-ghost{padding:6px 10px;font-size:12px}
.my-status-bar{display:flex;align-items:center;gap:6px;padding:8px 12px;background:var(--panel-2);border-bottom:1px solid var(--border);overflow-x:auto;flex-shrink:0;cursor:pointer}
.ms-chip{font-size:12px;padding:4px 8px;border-radius:6px;background:var(--bg);border:1px solid var(--border);white-space:nowrap;flex-shrink:0}
.ms-chip b{font-weight:700;margin-left:2px}
.ms-chip.hp b{color:var(--hp)}
.ms-chip.mp b{color:var(--mp)}
.ms-chip.hunger b{color:var(--hunger)}
.ms-chip.thirst b{color:var(--thirst)}
.ms-hint{font-size:11px;color:var(--muted);margin-left:auto;white-space:nowrap;flex-shrink:0}
.main{flex:1;display:flex;min-height:0}
.users{width:230px;background:var(--panel);border-right:1px solid var(--border);overflow-y:auto;flex-shrink:0;padding:8px}
.users h3{font-size:12px;color:var(--muted);padding:6px 8px;letter-spacing:.5px}
.user{padding:8px;border-radius:8px;font-size:13px;cursor:pointer}
.user:hover{background:rgba(255,255,255,.03)}
.user-row{display:flex;align-items:center;gap:6px}
.user .dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;background:var(--green)}
.user .dot.thinking{background:var(--yellow)}
.user .dot.guessed{background:var(--accent-2)}
.user .name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500}
.user .role-tag{font-size:10px;padding:1px 5px;border-radius:4px;background:var(--panel-2);color:var(--muted);flex-shrink:0}
.user .role-tag.host{background:rgba(233,69,96,.2);color:var(--accent)}
.user-bars{display:flex;gap:4px;margin-top:4px}
.user-bar{flex:1;height:4px;background:var(--bg);border-radius:2px;overflow:hidden}
.user-bar .fill{height:100%;border-radius:2px}
.user-bar .fill.hp{background:var(--hp)}
.user-bar .fill.mp{background:var(--mp)}
.user-detail{margin-top:6px;padding-top:6px;border-top:1px dashed var(--border);font-size:12px;color:var(--muted);line-height:1.6}
.user-detail div{word-break:break-word}
.user-detail .k{color:var(--text);font-weight:500}
.user-status-text{font-size:11px;color:var(--muted);margin-top:2px;padding-left:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.edit-user-btn{width:100%;margin-top:8px;padding:7px;background:rgba(233,69,96,.15);border:1px solid rgba(233,69,96,.35);color:var(--accent);font-weight:600;border-radius:8px;font-size:12px}
.chat{flex:1;display:flex;flex-direction:column;min-width:0}
.messag
