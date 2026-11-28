---
title: Tool Calling 与 MCP：模型怎么用工具，能力怎么被接入
published: 2026-08-19
category: AI
tags:
  - mcp
  - tool-calling
  - protocol
  - agent
draft: false
---

<figure class="note-figure" data-pagefind-ignore>
<div class="note-figure-scroll">
<svg viewBox="0 0 720 262" role="img" aria-label="模型向宿主应用发起工具调用，宿主通过 MCP 客户端访问 MCP Server 暴露的能力，Server 后面是具体实现">
  <defs>
    <marker id="arrow-mcp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M1 1 L8 5 L1 9" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round">
    <rect x="24" y="98" width="98" height="58" rx="4"/>
    <path d="M122 127 H 152" marker-end="url(#arrow-mcp)"/>
    <rect x="156" y="86" width="106" height="82" rx="4"/>
    <path d="M262 127 H 292" marker-end="url(#arrow-mcp)"/>
    <rect x="296" y="62" width="150" height="130" rx="4" class="accent"/>
    <path d="M296 96 H 446"/>
    <path d="M446 92 H 476 V 72 H 500"/>
    <path d="M446 116 H 476 V 112 H 500"/>
    <path d="M446 148 H 476 V 152 H 500"/>
    <path d="M446 172 H 476 V 192 H 500"/>
    <rect x="504" y="58" width="190" height="28" rx="3"/>
    <rect x="504" y="98" width="190" height="28" rx="3"/>
    <rect x="504" y="138" width="190" height="28" rx="3"/>
    <rect x="504" y="178" width="190" height="28" rx="3"/>
  </g>
  <text class="fm" x="24" y="84">MODEL</text>
  <text class="fs" x="42" y="131">决定调用谁</text>
  <text class="fm" x="156" y="72">CLIENT</text>
  <text class="fs" x="170" y="112">宿主应用</text>
  <text class="fs" x="170" y="132">负责连接</text>
  <text class="fs" x="170" y="152">转发请求</text>
  <text class="fm" x="296" y="50">MCP SERVER</text>
  <text class="fs" x="310" y="116">name · schema</text>
  <text class="fs" x="310" y="166">capability list</text>
  <text class="fs" x="520" y="77">文件系统</text>
  <text class="fs" x="520" y="117">浏览器</text>
  <text class="fs" x="520" y="157">数据库</text>
  <text class="fs" x="520" y="197">内部服务</text>
  <text class="fm" x="504" y="228">具体实现 · 可随时替换</text>
  <text class="fs" x="24" y="188">不关心实现细节</text>
  <text class="fs" x="24" y="208">换模型不动工具侧</text>
  <text class="fs" x="24" y="244">模型自己不会直接连 MCP Server</text>
</svg>
</div>
<p class="note-figure-hint" aria-hidden="true">横向滑动可看全图</p>
<figcaption>Tool Calling 解决「模型怎么发起调用」，MCP 解决「能力怎么被发现、描述和接入」。中间还隔着宿主应用里的 MCP Client，模型与具体实现因此可以各自替换。</figcaption>
</figure>

**MCP Server 是能力提供者（Capability Provider）。**

Tool Calling 解决的是模型如何调用工具，而 MCP 解决的是能力如何被统一发现、描述和调用。它把模型和具体工具实现解耦，使不同模型、不同应用都能通过统一协议访问外部能力，更适合构建可扩展的 Agent 系统。
