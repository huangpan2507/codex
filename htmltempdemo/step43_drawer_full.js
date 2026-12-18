// è¯¦ç»æ¸²ææ½å±éç½®é¡¹ï¼æç®å»çåãæ çæ¶©ä»£ç åè¯ï¼
    function renderDrawerForms(node) {
      let html = '';

      if (node.type === 'start') {
        const isExtraction = node.config.input_mode === 'extraction';
        html = `
          <div class="space-y-5">
            <!-- æ¨¡å¼åæ¢ -->
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="text-slate-900 font-bold text-xs flex items-center">
                  <i class="fa-solid fa-sliders text-emerald-600 mr-1.5"></i>
                  <span>ä»»å¡å¥åæ¥æ¶æ¹å¼</span>
                </label>
                <span class="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">èµ·ç¹è®¾ç½®</span>
              </div>
              <div class="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl text-center text-xs">
                <button onclick="setStartInputMode('extraction')" 
                  class="py-2 rounded-lg font-bold transition flex items-center justify-center space-x-1.5 ${isExtraction ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}">
                  <i class="fa-solid fa-wand-magic-sparkles text-amber-500"></i>
                  <span>å¯¹è¯èªç¶è¯­è¨ AI èªå¨æå</span>
                </button>
                <button onclick="setStartInputMode('form')" 
                  class="py-2 rounded-lg font-bold transition flex items-center justify-center space-x-1.5 ${!isExtraction ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-500 hover:text-slate-800'}">
                  <i class="fa-solid fa-list-check text-blue-500"></i>
                  <span>å¡«åæ åè¡¨ååèµ·</span>
                </button>
              </div>
            </div>

            <!-- èªç¶è¯­è¨æ¨¡å¼ä¸çæ¼ç»å¡ç -->
            ${isExtraction ? `
              <div class="p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl space-y-3">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-xs text-emerald-950 flex items-center">
                    <i class="fa-solid fa-robot mr-1.5 text-emerald-600"></i>
                    <span>å¤§æ¨¡åæå¾æåï¼ç¨æ·éä¾¿è¯´è¯ï¼ç³»ç»èªå¨è¯å«åºå¥åï¼</span>
                  </span>
                  <span class="text-[10px] bg-emerald-200 text-emerald-900 px-1.5 py-0.5 rounded font-bold">å¼ç®±å³ç¨</span>
                </div>

                <!-- äº¤äºæ¼ç»åº -->
                <div class="bg-white p-3 rounded-xl border border-emerald-200 space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-slate-800 text-[11px]">ä½éªæ¼ç»ï¼è¾å¥ä¸å¥è¯æµè¯åæ°æåææ</span>
                    <button onclick="runExtractionTest()" class="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition">
                      <i class="fa-solid fa-play mr-1"></i>æµè¯æå
                    </button>
                  </div>
                  <input type="text" id="testUserInputText" value="${node.config.test_user_query}" 
                    class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 font-medium focus:bg-white focus:border-emerald-500">
                  
                  <div id="testExtractResultBox" class="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5">
                    <div class="text-[11px] font-bold text-emerald-800 flex items-center justify-between">
                      <span>â¨ å·²æåè§£æå¹¶å¯¹é½ 4 é¡¹ä¸å¡åæ°ï¼</span>
                      <span class="text-[10px] bg-emerald-100 text-emerald-800 px-1 rounded">ç½®ä¿¡åº¦: 99.1%</span>
                    </div>
                    <div class="grid grid-cols-2 gap-2 text-[11px] pt-1">
                      <div class="bg-white p-2 rounded border border-slate-200">
                        <span class="text-slate-400 block text-[10px]">å®ç¹å»é¢</span>
                        <span class="font-bold text-slate-800">å¸ç¬¬ä¸äººæ°å»é¢ (H44010600021)</span>
                      </div>
                      <div class="bg-white p-2 rounded border border-slate-200">
                        <span class="text-slate-400 block text-[10px]">ææ¥å¨æ</span>
                        <span class="font-bold text-slate-800">2026å¹´ç¬¬ä¸å­£åº¦ (07-01~09-30)</span>
                      </div>
                      <div class="bg-white p-2 rounded border border-slate-200">
                        <span class="text-slate-400 block text-[10px]">ææ¥ç§å®¤</span>
                        <span class="font-bold text-slate-800">éª¨ç§åº·å¤çåº</span>
                      </div>
                      <div class="bg-white p-2 rounded border border-slate-200">
                        <span class="text-slate-400 block text-[10px]">å¤å®éå¼</span>
                        <span class="font-bold text-slate-800">åå¥é¢é´é &le; 14 å¤©</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ` : ''}

            <!-- ä¸å¡åæ°æ¸åå¡çï¼å¨ä¸­æä¸å¡æ ç­¾ï¼ -->
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="text-slate-900 font-bold text-xs flex items-center">
                  <i class="fa-solid fa-tags text-emerald-600 mr-1.5"></i>
                  <span>æååè¾åºç»ä¸æ¸¸ä½¿ç¨çä¸å¡åæ°æ ç­¾</span>
                </label>
                <span class="text-[10px] text-slate-400">ä¸æ¸¸èç¹ç´æ¥éè¿äºå½©è²æ ç­¾</span>
              </div>
              <div class="space-y-2">
                ${node.config.fields.map(f => `
                  <div class="bg-white p-3 rounded-xl border border-slate-200 hover:border-emerald-300 shadow-2xs flex items-center justify-between">
                    <div class="flex items-center space-x-2.5">
                      <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      <div>
                        <span class="font-bold text-slate-800 text-xs">${f.label}</span>
                        <span class="text-[10px] text-slate-400 block mt-0.5">${f.extract_rule}</span>
                      </div>
                    </div>
                    <div class="flex items-center space-x-2 shrink-0">
                      <span class="text-[10px] px-2 py-0.5 rounded font-semibold ${f.badgeColor}">${f.typeName}</span>
                      <span class="text-[10px] ${f.required ? 'text-rose-600 font-bold' : 'text-slate-400'}">${f.required ? 'å¿å¡«' : 'éå¡«'}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `;
      } 
      else if (node.type === 'api_market') {
        const isDataApi = node.marketType === 'data';
        const isExcelTool = node.apiId === 'tool_excel_export';
        html = `
          <div class="space-y-5">
            <!-- æ¥å£å¡ç -->
            <div class="p-3.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl">
              <div class="flex items-center justify-between mb-1">
                <span class="text-xs font-bold text-blue-900">${node.config.api_name}</span>
                <span class="text-[10px] px-2 py-0.5 rounded bg-blue-600 text-white font-medium">${isExcelTool ? 'äº¤ä»å·¥å·' : (isDataApi ? 'æ°æ®å¸åº' : 'çç®¡ç®æ³')}</span>
              </div>
              <p class="text-[11px] text-blue-800 leading-relaxed">${node.config.api_desc}</p>
              <div class="mt-2.5 flex items-center justify-between border-t border-blue-200/60 pt-2">
                <span class="text-[10px] text-blue-600"><i class="fa-solid fa-lock mr-1"></i>ä¸ç½å®å¨ååµè°ç¨ â¢ åç¯å¢éç½®</span>
                <button onclick="openMarketModalForNode('${node.id}')" class="px-2.5 py-1 bg-white hover:bg-blue-100 text-blue-700 border border-blue-300 rounded text-[11px] font-semibold transition shadow-2xs">
                  <i class="fa-solid fa-repeat mr-1"></i>ä»å¸åºæ¢ä¸ä¸ªå·¥å·
                </button>
              </div>
            </div>

            <!-- è¾å¥åæ°éç½®åºï¼çº¯ä¸å¡è¶åç¹éï¼ -->
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="text-slate-900 font-bold text-xs flex items-center">
                  <i class="fa-solid fa-right-to-bracket text-blue-600 mr-1.5"></i>
                  <span>è¾å¥åæ°ç»å®ï¼ç´æ¥ä¸æç¹éä¸æ¸¸ä¸­ææ ç­¾ï¼</span>
                </label>
                <span class="text-[10px] text-emerald-600 font-bold"><i class="fa-solid fa-wand-magic mr-1"></i>æ éæåä»£ç </span>
              </div>
              <div class="space-y-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                ${node.config.inputs.map((inp, idx) => `
                  <div class="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs space-y-2">
                    <div class="flex items-center justify-between text-xs">
                      <span class="font-bold text-slate-800">${inp.label}</span>
                      <span class="text-[10px] text-rose-500 font-medium">å¿å¡«</span>
                    </div>
                    <p class="text-[10px] text-slate-400">${inp.desc}</p>
                    
                    <div class="flex items-center space-x-2 pt-1">
                      <select onchange="handleSourceModeToggle('${node.id}', ${idx}, this.value)" 
                        class="bg-slate-100 border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-700 font-medium focus:outline-none shrink-0">
                        <option value="ref" ${inp.source === 'ref' ? 'selected' : ''}>ð å¼ç¨ä¸æ¸¸æ°æ®</option>
                        <option value="const" ${inp.source === 'const' ? 'selected' : ''}>âï¸ åºå®åå®¹</option>
                      </select>

                      ${inp.source === 'ref' 
                        ? renderBusinessCapsuleSelect(node.id, idx, inp.boundTag)
                        : `<input type="text" onchange="handleConstValueChange('${node.id}', ${idx}, this.value)" value="${inp.boundTag}" placeholder="è¯·è¾å¥..." class="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-800 font-medium focus:bg-white focus:border-blue-500">`
                      }
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- è¾åºåæ°éç½®åº (äº®ç¹ï¼æç» vs ç»è®¡èªç±å¾é) -->
            ${!isExcelTool ? `
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-slate-900 font-bold text-xs flex items-center">
                    <i class="fa-solid fa-right-from-bracket text-emerald-600 mr-1.5"></i>
                    <span>è¾åºç»æå½¢æ</span>
                  </label>
                  ${isDataApi ? `
                    <div class="flex bg-slate-200 p-0.5 rounded-lg text-xs font-medium">
                      <button onclick="toggleApiOutputMode('${node.id}', 'detail')" class="px-3 py-1 rounded-md ${node.config.outputMode !== 'summary' ? 'bg-white text-blue-700 shadow-2xs font-bold' : 'text-slate-500'}">è¿åæç»è¡¨æ ¼</button>
                      <button onclick="toggleApiOutputMode('${node.id}', 'summary')" class="px-3 py-1 rounded-md ${node.config.outputMode === 'summary' ? 'bg-white text-amber-700 shadow-2xs font-bold' : 'text-slate-500'}">ç´æ¥è¿åæ±æ»ç»è®¡</button>
                    </div>
                  ` : ''}
                </div>

                ${node.config.outputMode === 'summary' ? `
                  <div class="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
                    <div class="text-xs font-bold text-amber-900 flex items-center justify-between">
                      <span>â¨ ç´æ¥å¨åç«¯å®æç»è®¡è®¡ç®</span>
                      <span class="text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded font-bold">æ¶ç­åç»æ±æ»èç¹</span>
                    </div>
                    <p class="text-[11px] text-amber-800">ç±åé¨ä¸çº¿æ°æ®åºç´æ¥ç®åºæ»æ°ï¼ä¸æ¸¸å¤§æ¨¡åç´æ¥ç¨æ°å­ï¼é¿åå¡é¡¿ï¼</p>
                    <select class="w-full bg-white border border-amber-300 rounded-lg px-2.5 py-2 text-xs text-slate-800 font-semibold">
                      <option selected>æ±åï¼æ¶åå»ä¿ç»ç­¹æ»éé¢ (å)</option>
                      <option>è®¡æ°ï¼æ¬æ¬¡ææ¥æ¶åçæ»ä½é¢äººæ¬¡</option>
                      <option>å¹³åå¼ï¼å¹³ååå¥é¢é´éå¤©æ°</option>
                    </select>
                  </div>
                ` : `
                  <div class="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                    <div class="text-[11px] text-slate-500 flex items-center justify-between">
                      <span>å¾éä¼ ç»ä¸æ¸¸çä¸å¡å­æ®µï¼</span>
                      <span class="text-blue-600 cursor-pointer font-medium hover:underline" onclick="showNotification('å·²å¨éææå­æ®µ', 'success')">å¨é</span>
                    </div>
                    <div class="grid grid-cols-2 gap-2 text-xs">
                      <label class="flex items-center space-x-2 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
                        <input type="checkbox" checked class="rounded text-blue-600">
                        <span class="font-medium text-slate-800">åä¿äººå§å (èªå¨è±æ)</span>
                      </label>
                      <label class="flex items-center space-x-2 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
                        <input type="checkbox" checked class="rounded text-blue-600">
                        <span class="font-medium text-slate-800">ä¸¤æ¬¡å¥é¢é´éå¤©æ°</span>
                      </label>
                      <label class="flex items-center space-x-2 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
                        <input type="checkbox" checked class="rounded text-blue-600">
                        <span class="font-medium text-slate-800">å»ä¿ç»ç­¹æ¥ééé¢</span>
                      </label>
                      <label class="flex items-center space-x-2 bg-white p-2 rounded-lg border border-slate-200 cursor-pointer">
                        <input type="checkbox" checked class="rounded text-blue-600">
                        <span class="font-medium text-slate-800">åºé¢ç¬¬ä¸ä¸»è¯æ­</span>
                      </label>
                    </div>
                  </div>
                `}
              </div>
            ` : `
              <!-- Excel å·¥å·ä¸äº«è¾åºè¯´æ -->
              <div class="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1.5 text-xs text-emerald-900">
                <span class="font-bold flex items-center"><i class="fa-solid fa-file-excel mr-1.5 text-emerald-600"></i>ç´æ¥äº§åºæ å Excel éä»¶</span>
                <p class="text-[11px] text-emerald-800">
                  èªå¨å¥ç¨å±æ¹è§èæ ·å¼ï¼çæä¸è½½é¾æ¥ <code>excel_download_url</code>ï¼ä¸æ¸¸ãæ ¸æ¥ååºèç¹ãå¯ç´æ¥åç»ç¨æ·ã
                </p>
              </div>
            `}
          </div>
        `;
      }
      else if (node.type === 'llm_process') {
        html = `
          <div class="space-y-4">
            <div>
              <label class="block text-slate-800 font-bold mb-1">éæ©åºåº§å¤§æ¨¡å</label>
              <select class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800 focus:border-blue-500">
                <option selected>DeepSeek-R1 (å»ä¿æ¿å¡äºç§æå 70B) - å¼ºé»è¾æ¨æ¼</option>
                <option>éä¹åé® Qwen2.5-72B-Medical - å»çä¸ç²¾</option>
              </select>
            </div>

            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="text-slate-800 font-bold text-xs">å¤§æ¨¡åè¾åºæ¹å¼</label>
                <span class="text-[10px] text-purple-600 font-semibold">å³å®åç»­æµç¨æä¹èµ°</span>
              </div>
              <div class="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg text-center text-xs">
                <button onclick="setLlmOutputType('${node.id}', 'text')" class="py-1.5 rounded-md ${node.config.output_type === 'text' ? 'bg-white font-bold text-purple-700 shadow-2xs' : 'text-slate-500'}">æ°åç»¼ååæå¬å½æ¥å</button>
                <button onclick="setLlmOutputType('${node.id}', 'condition')" class="py-1.5 rounded-md ${node.config.output_type === 'condition' ? 'bg-white font-bold text-purple-700 shadow-2xs' : 'text-slate-500'}">å¤æ­åç±»åæµ (æ¨è)</button>
              </div>
            </div>

            ${node.config.output_type === 'condition' ? `
              <div class="p-3 bg-purple-50 border border-purple-200 rounded-xl space-y-2">
                <div class="flex items-center justify-between text-xs font-bold text-purple-900">
                  <span>â¨ èªå¨åæµåºå£ï¼èç¹å³ä¾§èªå¨é¿åºè¿ 3 æ¡æµåçº¿ï¼</span>
                </div>
                <div class="space-y-1.5">
                  <div class="flex items-center space-x-2 bg-white p-2 rounded-lg border border-purple-200 text-xs font-medium text-rose-700">
                    <span class="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                    <span>ä¸¥éæ¶å«æ¶æåè§£ä½é¢ â èµ°åãç§»äº¤ä¸æ¡ç¨½æ¥ãåæ¯</span>
                  </div>
                  <div class="flex items-center space-x-2 bg-white p-2 rounded-lg border border-purple-200 text-xs font-medium text-amber-700">
                    <span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    <span>çä¼¼ä¸´åºè¿åº¦æ¶æ²» â èµ°åãçº¦è°å®ç¹æºæéæèªæ¥ãåæ¯</span>
                  </div>
                  <div class="flex items-center space-x-2 bg-white p-2 rounded-lg border border-purple-200 text-xs font-medium text-emerald-700">
                    <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span>ææ æ­£å¸¸/åçè½¬é¢ â èµ°åãå½æ¡£å¤æ¥ãåæ¯</span>
                  </div>
                </div>
              </div>
            ` : ''}

            <!-- æç¤ºè¯ç¼æï¼æ¶ç­è±æ¬å·ä»£ç ï¼å¨ç¨ç¹å»æå¥ä¸­æè¶å -->
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <label class="block text-slate-800 font-bold">ç å¤æç¤ºè¯è¦æ±ï¼ç¹å»ä¸æ¹è¶åå³å¯å å¥ï¼</label>
                <button onclick="insertMedicalPromptTemplate()" class="text-blue-600 hover:underline text-[11px] font-semibold">
                  <i class="fa-solid fa-wand-magic-sparkles mr-1"></i>å¥ç¨å®æ¹å»ä¿æ¨¡æ¿
                </button>
              </div>

              <!-- å¿«æ·æå¥çè¶åæ  -->
              <div class="flex flex-wrap gap-1.5 mb-2">
                <span onclick="insertPromptCapsule('ãç­åºççç¹çæ¡éåã')" class="px-2 py-0.5 rounded-full bg-indigo-100 hover:bg-indigo-200 text-indigo-800 text-[11px] font-semibold cursor-pointer border border-indigo-200 transition">
                  +æå¥ ç­åºççç¹çæ¡
                </span>
                <span onclick="insertPromptCapsule('ãæ¿ç­æ³è§æ¡æ¬¾ä¾æ®ã')" class="px-2 py-0.5 rounded-full bg-sky-100 hover:bg-sky-200 text-sky-800 text-[11px] font-semibold cursor-pointer border border-sky-200 transition">
                  +æå¥ æ¿ç­æ³è§ä¾æ®
                </span>
                <span onclick="insertPromptCapsule('ãç®æ å®ç¹å»é¢åç§°ã')" class="px-2 py-0.5 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[11px] font-semibold cursor-pointer border border-emerald-200 transition">
                  +æå¥ å®ç¹å»é¢åç§°
                </span>
              </div>

              <textarea id="llmPromptTextarea" rows="4" class="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 leading-relaxed focus:bg-white focus:border-purple-500 font-medium">${node.config.prompt_template}</textarea>
            </div>
          </div>
        `;
      }
      else if (node.type === 'db_direct') {
        html = `
          <div class="space-y-4">
            <div class="bg-purple-50 p-3.5 rounded-xl border border-purple-200 text-purple-900">
              <span class="font-bold flex items-center text-xs"><i class="fa-solid fa-database mr-1.5 text-purple-600"></i>ç´æ¥æ¥æ°åå¯¼ï¼ä¸å¡æ ä»£ç æ¨¡å¼ï¼</span>
              <p class="text-[11px] text-purple-800 mt-0.5">ä¸å¡äººååªéç¹éè¦æ¥åªå¼ è¡¨åè¿æ»¤æ¡ä»¶ï¼ä¸ç¨å SELECT è¯­å¥ï¼</p>
            </div>

            <div class="space-y-3">
              <div>
                <label class="block text-slate-800 font-bold mb-1">éæ©ä¸å¡æ°æ®è¡¨</label>
                <select class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800">
                  <option selected>å®ç¹å»çæºæå°±å»ä½é¢ç»ç®ä¸»è¡¨ (yb_settle_main)</option>
                  <option>è¯åä¸å»ç¨èæè¿éå­æµæ°´æç»è¡¨ (yb_drug_inventory)</option>
                </select>
              </div>

              <div>
                <label class="block text-slate-800 font-bold mb-1">ç¹éè¿æ»¤æ¡ä»¶</label>
                <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-200 space-y-2 text-xs">
                  <div class="flex items-center space-x-2">
                    <span class="font-medium text-slate-700 w-24">å»é¢å®ç¹ç¼ç  =</span>
                    <span class="px-2 py-1 bg-emerald-100 text-emerald-800 font-semibold rounded text-[11px]">èµ·ç¹å¥å â¢ ç®æ å®ç¹å»é¢åç§°/ç¼ç </span>
                  </div>
                  <div class="flex items-center space-x-2">
                    <span class="font-medium text-slate-700 w-24">åå¥é¢é´é &le;</span>
                    <span class="px-2 py-1 bg-amber-100 text-amber-800 font-semibold rounded text-[11px]">èµ·ç¹å¥å â¢ 14å¤©</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      }
      else if (node.type === 'rag_kb') {
        html = `
          <div class="space-y-4">
            <div class="bg-sky-50 p-3.5 rounded-xl border border-sky-200 text-sky-950">
              <span class="font-bold flex items-center text-xs"><i class="fa-solid fa-book-bookmark mr-1.5 text-sky-600"></i>å»ä¿æ¿ç­æ³è§åºèªå¨æ£ç´¢</span>
              <p class="text-[11px] text-sky-800 mt-0.5">æ éæå¨ç¿»æ¾æä»¶ï¼ç³»ç»èªå¨å¹éãå»çä¿éåºéä½¿ç¨çç®¡æ¡ä¾ãææ°æ¡æ¬¾ã</p>
            </div>

            <div>
              <label class="block text-slate-800 font-bold mb-1">éæ©å¹éæ¡ä¾åº</label>
              <select class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-semibold text-slate-800">
                <option selected>å½å®¶åå°æ¹å»ä¿åºéçç®¡æ¡ä¾åº (2026åè§ç)</option>
                <option>å¨å½å»çæå¡æ¶è´¹é¡¹ç®è§è</option>
              </select>
            </div>

            <div>
              <label class="block text-slate-800 font-bold mb-1">æ£ç´¢å³æ³¨ç¹</label>
              <textarea rows="3" class="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 font-medium">${node.config.query_prompt}</textarea>
            </div>
          </div>
        `;
      }
      else if (node.type === 'end') {
        html = `
          <div class="space-y-4">
            <div class="bg-slate-100 p-3.5 rounded-xl border border-slate-200 text-slate-800">
              <span class="font-bold flex items-center text-xs"><i class="fa-solid fa-circle-stop mr-1.5 text-slate-600"></i>æç»æ ¸æ¥ååºäº¤ä»åå®¹</span>
              <p class="text-[11px] text-slate-500 mt-0.5">æ±èè£å³æ¥åä¸çæç Excel éä»¶ï¼è¿åç»å»ä¿çç®¡åã</p>
            </div>

            <div class="space-y-2">
              <div class="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                <span class="font-bold text-slate-800">ð å»ä¿æºè½ç¨½æ ¸ç»¼åè£å³æ¥å</span>
                <span class="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold text-[11px]">æ¨¡åæºè½ç å¤ â¢ è£å³å¬å½</span>
              </div>
              <div class="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                <span class="font-bold text-slate-800">ð Excel çç¹çä¾èªæ¥åºç¨¿</span>
                <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold text-[11px]">Excelåºç¨¿å·¥å· â¢ çææä»¶ä¸è½½é¾æ¥</span>
              </div>
            </div>
          </div>
        `;
      }
      else {
        html = `
          <div class="space-y-4">
            <div>
              <label class="block text-slate-800 font-bold mb-1">èç¹åç§°</label>
              <input type="text" value="${node.title}" class="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs">
            </div>
          </div>
        `;
      }

      return html;
    }

    function handleCapsuleChange(nodeId, inputIdx, val) {
      const node = flowNodes.find(n => n.id === nodeId);
      if (node && node.config && node.config.inputs && node.config.inputs[inputIdx]) {
        node.config.inputs[inputIdx].boundTag = val;
        showNotification(`å·²ç»å®å¥å: ${val}`, 'info');
      }
    }

    function handleSourceModeToggle(nodeId, inputIdx, mode) {
      const node = flowNodes.find(n => n.id === nodeId);
      if (node && node.config && node.config.inputs && node.config.inputs[inputIdx]) {
        node.config.inputs[inputIdx].source = mode;
        openConfigDrawer(node);
      }
    }

    function handleConstValueChange(nodeId, inputIdx, val) {
      const node = flowNodes.find(n => n.id === nodeId);
      if (node && node.config && node.config.inputs && node.config.inputs[inputIdx]) {
        node.config.inputs[inputIdx].boundTag = val;
      }
    }

    function setStartInputMode(mode) {
      const node = flowNodes.find(n => n.id === 'node_start');
      if (node && node.config) {
        node.config.input_mode = mode;
        openConfigDrawer(node);
        renderFlowCanvas();
        showNotification(mode === 'extraction' ? 'å·²åæ¢ä¸ºï¼å¯¹è¯èªç¶è¯­è¨ AI èªå¨æå' : 'å·²åæ¢ä¸ºï¼å¡«åæ åè¡¨ååèµ·', 'info');
      }
    }

    function runExtractionTest() {
      const box = document.getElementById('testExtractResultBox');
      box.innerHTML = `<div class="p-3 text-center text-emerald-700 font-semibold">æ­£å¨ç± DeepSeek-R1 æºè½è§£ææå¾ä¸å®ä½...</div>`;
      setTimeout(() => {
        box.innerHTML = `
          <div class="text-[11px] font-bold text-emerald-800 flex items-center justify-between">
            <span>â¨ æåæå 4 é¡¹ä¸å¡åæ°ï¼</span>
            <span class="text-[10px] bg-emerald-100 text-emerald-800 px-1 rounded">ç½®ä¿¡åº¦: 99.1%</span>
          </div>
          <div class="grid grid-cols-2 gap-2 text-[11px] pt-1">
            <div class="bg-white p-2 rounded border border-slate-200">
              <span class="text-slate-400 block text-[10px]">å®ç¹å»é¢</span>
              <span class="font-bold text-slate-800">å¸ç¬¬ä¸äººæ°å»é¢ (H44010600021)</span>
            </div>
            <div class="bg-white p-2 rounded border border-slate-200">
              <span class="text-slate-400 block text-[10px]">ææ¥å¨æ</span>
              <span class="font-bold text-slate-800">2026å¹´ç¬¬ä¸å­£åº¦ (07-01~09-30)</span>
            </div>
            <div class="bg-white p-2 rounded border border-slate-200">
              <span class="text-slate-400 block text-[10px]">ææ¥ç§å®¤</span>
              <span class="font-bold text-slate-800">éª¨ç§åº·å¤çåº</span>
            </div>
            <div class="bg-white p-2 rounded border border-slate-200">
              <span class="text-slate-400 block text-[10px]">å¤å®éå¼</span>
              <span class="font-bold text-slate-800">åå¥é¢é´é &le; 14 å¤©</span>
            </div>
          </div>
        `;
        showNotification('èªç¶è¯­è¨æ½åæ¼ç»æåï¼', 'success');
      }, 500);
    }

    function insertPromptCapsule(capsuleText) {
      const textarea = document.getElementById('llmPromptTextarea');
      if (textarea) {
        textarea.value += ' ' + capsuleText + ' ';
        textarea.focus();
        showNotification(`å·²æå¥ä¸å¡è¶å: ${capsuleText}`, 'info');
      }
    }

    function insertMedicalPromptTemplate() {
      const textarea = document.getElementById('llmPromptTextarea');
      if (textarea) {
        textarea.value = 'ä½ä¸ºèµæ·±å»ä¿åºéç¨½æ ¸ä¸å®¶ï¼è¯·æ ¹æ®ç­æ¥åºçãç­åºççç¹çæ¡éåãï¼å¯¹ç§ãæ¿ç­æ³è§æ¡æ¬¾ä¾æ®ãï¼å®¢è§è£å³ãç®æ å®ç¹å»é¢åç§°ãæ¯å¦å­å¨ä¸»è§è§é¿åçç§æ»é¢é¢ä»çæ¶æåè§£ä½é¢è¡ä¸ºï¼å¹¶ç»åºæç¡®çè¿è§è¯çº§ã';
        showNotification('å·²æåå¥ç¨å®æ¹å»ä¿ç¨½æ ¸ç å¤æç¤ºè¯æ¨¡æ¿ï¼', 'success');
      }
    }

    function toggleApiOutputMode(nodeId, mode) {
      const node = flowNodes.find(n => n.id === nodeId);
      if (node && node.config) {
        node.config.outputMode = mode;
        openConfigDrawer(node);
        renderFlowCanvas();
        showNotification(mode === 'summary' ? 'å·²åæ¢ä¸ºï¼ç´æ¥è¿åææ æ±æ»ç»è®¡' : 'å·²åæ¢ä¸ºï¼è¿åæç»æ°æ®è¡¨æ ¼', 'info');
      }
    }

    function setLlmOutputType(nodeId, type) {
      const node = flowNodes.find(n => n.id === nodeId);
      if (node && node.config) {
        node.config.output_type = type;
        openConfigDrawer(node);
        renderFlowCanvas();
        showNotification(type === 'condition' ? 'å·²åæ¢ä¸ºï¼å¤æ­åç±»æµè½¬æ¨¡å¼' : 'å·²åæ¢ä¸ºï¼æ°åå¬å½æ¥åæ¨¡å¼', 'info');
      }
    }

    function saveCurrentNodeConfig() {
      showNotification('èç¹éç½®å·²ä¿å­å¹¶çæ', 'success');
      closeConfigDrawer();
      renderFlowCanvas();
    }

    function testCurrentNode() {
      showNotification('æ­£å¨æ¨¡æè¿è¡è¯¥èç¹...', 'info');
      setTimeout(() => {
        showNotification('æµè¯éè¿ï¼èæ¶ 38msï¼ä¸å¡æ°æ®æ£éªæ­£å¸¸', 'success');
      }, 600);
    }

    let targetNodeForMarket = null;
    function openMarketModal() {
      targetNodeForMarket = null;
      renderMarketCards(marketCapabilities);
      document.getElementById('apiMarketModal').classList.remove('hidden');
    }

    function openMarketModalForNode(nodeId) {
      targetNodeForMarket = nodeId;
      renderMarketCards(marketCapabilities);
      document.getElementById('apiMarketModal').classList.remove('hidden');
    }

    function filterMarketCategory(cat) {
      document.querySelectorAll('#marketCategoryTabs button').forEach(btn => {
        btn.classList.remove('bg-blue-600', 'text-white', 'shadow-2xs');
        btn.classList.add('bg-white', 'text-slate-600');
      });
      event.target.classList.remove('bg-white', 'text-slate-600');
      event.target.classList.add('bg-blue-600', 'text-white', 'shadow-2xs');

      if (cat === 'all') {
        renderMarketCards(marketCapabilities);
      } else {
        const filtered = marketCapabilities.filter(m => m.category === cat);
        renderMarketCards(filtered);
      }
    }

    function searchMarketItems() {
      const q = document.getElementById('marketSearchInput').value.toLowerCase();
      const filtered = marketCapabilities.filter(m => 
        m.name.toLowerCase().includes(q) || 
        m.desc.toLowerCase().includes(q)
      );
      renderMarketCards(filtered);
    }

    function renderMarketCards(items) {
      const container = document.getElementById('marketCardGrid');
      container.innerHTML = '';

      items.forEach(item => {
        const isData = item.category === 'data';
        const card = document.createElement('div');
        card.className = "bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all flex flex-col justify-between";
        card.innerHTML = `
          <div>
            <div class="flex items-start justify-between mb-2">
              <div class="flex items-center space-x-2">
                <div class="w-8 h-8 rounded-lg ${isData ? 'bg-blue-100 text-blue-700' : 'bg-indigo-100 text-indigo-700'} flex items-center justify-center text-xs">
                  <i class="fa-solid ${isData ? 'fa-database' : (item.id === 'tool_excel_export' ? 'fa-file-excel' : 'fa-calculator')}"></i>
                </div>
                <div>
                  <h4 class="text-xs font-bold text-slate-800">${item.name}</h4>
                  <span class="text-[10px] text-slate-400">${isData ? 'å»ä¿æ°æ®æ¥å£' : 'çç®¡ç®æ³å·¥å·'}</span>
                </div>
              </div>
              <span class="text-[10px] px-2 py-0.5 rounded-full font-medium ${isData ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'}">
                ${item.badge}
              </span>
            </div>
            <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">${item.desc}</p>

            <div class="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-[10px] space-y-1 mb-3">
              <div class="text-slate-600"><b>éè¦è¾å¥:</b> ${item.inputs.join('ã')}</div>
              <div class="text-slate-600"><b>è¾åºç»æ:</b> ${item.outputs.join('ã')}</div>
            </div>
          </div>

          <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
            <span class="text-[10px] text-emerald-600 flex items-center"><i class="fa-solid fa-shield-halved mr-1"></i>åè§å®¡è®¡éè¿</span>
            <button onclick="applyMarketItemToNode('${item.id}')" class="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs shadow-2xs transition">
              éç¨æ­¤è½å
            </button>
          </div>
        `;
        container.appendChild(card);
      });
    }

    function applyMarketItemToNode(itemId) {
      const item = marketCapabilities.find(m => m.id === itemId);
      if (!item) return;

      if (targetNodeForMarket) {
        const node = flowNodes.find(n => n.id === targetNodeForMarket);
        if (node) {
          node.title = `è½åï¼${item.name}`;
          node.tag = item.category === 'data' ? 'æ°æ®å¸åº' : 'ç®æ³å·¥å·';
          node.marketType = item.category;
          node.apiId = item.id;
          node.config.api_name = item.name;
          node.config.api_desc = item.desc;
          node.config.inputs = item.inputs.map(i => ({
            field: i,
            label: i,
            source: 'ref',
            boundTag: 'èµ·ç¹å¥å â¢ ç®æ å®ç¹å»é¢åç§°/ç¼ç ',
            desc: 'ä¸å¡è¾å¥é¡¹'
          }));
          openConfigDrawer(node);
        }
      }
      closeModal('apiMarketModal');
      renderFlowCanvas();
      showNotification(`å·²è£è½½è½åï¼${item.name}`, 'success');
    }

    let draggedNodeType = null;
    function handleDragStart(e, type) {
      draggedNodeType = type;
      e.dataTransfer.setData('text/plain', type);
    }
    function allowDrop(e) { e.preventDefault(); }
    function handleDrop(e) {
      e.preventDefault();
      const type = e.dataTransfer.getData('text/plain') || draggedNodeType;
      if (!type) return;
      const rect = document.getElementById('canvasContainer').getBoundingClientRect();
      const x = Math.max(20, e.clientX - rect.left - 120);
      const y = Math.max(20, e.clientY - rect.top - 40);
      createNewNodeAt(type, x, y);
    }
    function addNodeToCenter(type) {
      createNewNodeAt(type, 500 + Math.floor(Math.random() * 60) - 30, 220 + Math.floor(Math.random() * 60) - 30);
    }

    function createNewNodeAt(type, x, y) {
      const newId = 'node_' + Math.floor(Math.random() * 8999 + 1000);
      let newNode = null;

      if (type === 'api_market') {
        newNode = {
          id: newId,
          type: 'api_market',
          marketType: 'data',
          title: 'è½åï¼å°±å»ç»ç®æç»æ¥è¯¢',
          tag: 'æ°æ®å¸åº',
          x: x,
          y: y,
          icon: 'fa-solid fa-store',
          color: 'blue',
          config: {
            api_name: 'å»ä¿å°±å»ç»ç®æç»æ¥è¯¢æå¡',
            api_desc: 'æ ¹æ®å»é¢ä»£ç åæ ¸æ¥å¨æï¼è¯»åæ£èè¿ç»­ä½é¢è®°å½ãåºå¥é¢é´éä¸è´¹ç¨æ¸å',
            inputs: [
              { field: 'hospital_code', label: 'ç®æ å®ç¹å»é¢', source: 'ref', boundTag: 'èµ·ç¹å¥å â¢ ç®æ å®ç¹å»é¢åç§°/ç¼ç ', desc: 'å»ä¿å¯ä¸ç¼ç ' }
            ],
            outputMode: 'detail'
          }
        };
      } else if (type === 'llm_process') {
        newNode = {
          id: newId,
          type: 'llm_process',
          title: 'æ¨¡åæºè½ç å¤ä¸å®æ§',
          tag: 'å¤§æ¨¡åç å¤',
          x: x,
          y: y,
          icon: 'fa-solid fa-brain',
          color: 'purple',
          config: {
            model_name: 'DeepSeek-R1 (å»ä¿æ¿å¡äºç§æå 70B)',
            prompt_template: 'ä½ä¸ºå»ä¿ç¨½æ ¸ä¸å®¶ï¼åæãç­åºççç¹çæ¡éåãã',
            output_type: 'condition'
          }
        };
      } else {
        newNode = {
          id: newId,
          type: type,
          title: 'æ°åè½å¤çèç¹',
          tag: 'å¤ç',
          x: x,
          y: y,
          icon: 'fa-solid fa-cube',
          color: 'slate',
          config: {}
        };
      }

      flowNodes.push(newNode);
      renderFlowCanvas();
      selectNode(newId);
      showNotification(`å·²æ°å¢èç¹ï¼${newNode.title}`, 'success');
    }

    function duplicateNode(nodeId, e) {
      if (e) e.stopPropagation();
      const node = flowNodes.find(n => n.id === nodeId);
      if (!node) return;
      const newId = 'node_' + Math.floor(Math.random() * 8999 + 1000);
      const cloned = JSON.parse(JSON.stringify(node));
      cloned.id = newId;
      cloned.title = cloned.title + ' (å¯æ¬)';
      cloned.x += 40;
      cloned.y += 40;
      flowNodes.push(cloned);
      renderFlowCanvas();
      selectNode(newId);
      showNotification('èç¹å·²å¤å¶', 'info');
    }

    function deleteNode(nodeId, e) {
      if (e) e.stopPropagation();
      flowNodes = flowNodes.filter(n => n.id !== nodeId);
      flowConnections = flowConnections.filter(c => c.from !== nodeId && c.to !== nodeId);
      if (selectedNodeId === nodeId) closeConfigDrawer();
      renderFlowCanvas();
      showNotification('èç¹å·²å é¤', 'info');
    }

    function clearCanvas() {
      if (confirm('ç¡®è®¤æ¸ç©ºç»å¸ä¸çææèç¹åï¼')) {
        flowNodes = [];
        flowConnections = [];
        closeConfigDrawer();
        renderFlowCanvas();
        showNotification('ç»å¸å·²æ¸ç©º', 'info');
      }
    }

    function resetFlowDemo() {
      location.reload();
    }

    function autoLayoutNodes() {
      flowNodes.forEach((node) => {
        if (node.type === 'start') { node.x = 40; node.y = 180; }
        if (node.id === 'node_data_api') { node.x = 320; node.y = 120; }
        if (node.id === 'node_algo_api') { node.x = 640; node.y = 120; }
        if (node.id === 'node_rag') { node.x = 640; node.y = 360; }
        if (node.id === 'node_llm') { node.x = 960; node.y = 200; }
        if (node.id === 'node_excel') { node.x = 1300; node.y = 110; }
        if (node.id === 'node_end') { node.x = 1300; node.y = 340; }
      });
      renderFlowCanvas();
      showNotification('å·²èªå¨æ´çç»é¢æç', 'success');
    }

    function filterNodes() {
      const q = document.getElementById('nodeSearchInput').value.toLowerCase();
      document.querySelectorAll('#nodePaletteList > div').forEach(group => {
        const text = group.innerText.toLowerCase();
        group.style.display = text.includes(q) ? 'block' : 'none';
      });
    }

    function startExecutionSimulation() {
      const modal = document.getElementById('runSimulationModal');
      const logContainer = document.getElementById('simulationLogs');
      logContainer.innerHTML = '';
      modal.classList.remove('hidden');

      const steps = [
        {
          title: 'èç¹ 1: [æ ¸æ¥ä»»å¡å¥åå®ä¹] æºè½è§£æè¾å¥',
          desc: 'æ¥æ¶èªç¶è¯­è¨è¯·æ±ãAI æåè¯å«å»é¢ <b>H44010600021 (æå¸ç¬¬ä¸äººæ°å»é¢)</b>ï¼æ¶é´è·¨åº¦ <b>2026å¹´ç¬¬ä¸å­£åº¦</b>ï¼çç§ <b>éª¨ç§åº·å¤</b>ï¼å¤å®é¨æ§ <b>14å¤©</b>ã',
          badge: 'èæ¶ 12ms'
        },
        {
          title: 'èç¹ 2: [è½åå¸åº - å°±å»ç»ç®æç»æ¥è¯¢] æ§è¡å®æ',
          desc: 'æåè°åä½é¢ç»ç®è®°å½ 1,248 äººæ¬¡ãæå¾éå­æ®µè¾åºè±ææç»è¡¨æ ¼ï¼åä½å­æ®µå·²å¨ç½å³å¥é¤ã',
          badge: 'èæ¶ 120ms'
        },
        {
          title: 'èç¹ 3: [è½åå¸åº - åè§£ä½é¢å¤å®ç®æ³] æ§è¡å®æ',
          desc: 'æ¯å¯¹åºé¢ä¸åæ¬¡å¥é¢ä¸»è¦è¯æ­ãç­åº 32 äººæ¬¡ç¬¦åâ14å¤©åå ç¸åä¸»è¯äºæ¬¡å¥é¢âé«å±ç¹å¾ï¼æ¶åç»ç­¹éé¢ 286,410.00 åã',
          badge: 'èæ¶ 85ms'
        },
        {
          title: 'èç¹ 4: [æ¿ç­æ³è§æ¡ä¾æ£ç´¢] ä¾æ®å¯¹é½',
          desc: 'åºäºæ³è§åºæ£ç´¢ï¼ç²¾åå½ä¸­ãå»çä¿éåºéä½¿ç¨çç£ç®¡çæ¡ä¾ãç¬¬åäºæ¡å³äºåè§£ä½é¢çè¿½è´£æ¡æ¬¾ã',
          badge: 'èæ¶ 48ms'
        },
        {
          title: 'èç¹ 5: [DeepSeek-R1 æ¨¡åæºè½ç å¤] ç å¤å®æ',
          desc: 'ãèªå¨å½ä¸­åæµåæ¯ãï¼è¯å«åºéª¨ç§æ¯åæçº¿åæ¬¡ä½é¢è¡ä¸ºå·æä¸»è§è§é¿éé¢æå¾ï¼å½ä¸­åæ¯ï¼<b>âä¸¥éæ¶å«æ¶æåè§£ä½é¢ (ç§»äº¤ä¸æ¡ç¨½æ¥)â</b>ã',
          badge: 'èæ¶ 1420ms'
        },
        {
          title: 'èç¹ 6: [è½åå¸åº - Excel è§èç¨½æ ¸åºç¨¿å·¥å·] æ§è¡å®æ',
          desc: 'è°ç¨ç¬ç«å¾®æå¡å·¥å·ï¼32 æ¡çç¹æ°æ®å·²æåæ¸²æä¸ºè§èè¡¨æ ¼æ ·å¼ã<br><a href="#" onclick="alert(\'æ¼ç¤ºååï¼æ­£å¨æ¨¡æä¸è½½ H44010600021_åè§£ä½é¢çç¹æ ¸æ¥åºç¨¿.xlsx\')" class="text-blue-600 underline font-semibold mt-1 inline-block"><i class="fa-solid fa-download mr-1"></i>ä¸è½½ æå®ç¹å»é¢_åè§£ä½é¢çç¹çä¾èªæ¥åºç¨¿.xlsx (42KB)</a>',
          badge: 'èæ¶ 62ms'
        },
        {
          title: 'èç¹ 7: [æ ¸æ¥ååºè¾åº] ä»»å¡åæ»¡äº¤ä»',
          desc: 'ç¨½æ ¸ç»¼åå¬å½ææ¬ä¸ Excel åºç¨¿éä»¶å·²æåè¿åç»å»ä¿çç®¡æ»å°ã',
          badge: 'æ»èæ¶ 1.84s'
        }
      ];

      steps.forEach((step, idx) => {
        setTimeout(() => {
          const card = document.createElement('div');
          card.className = "bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-1 animate-in fade-in slide-in-from-bottom duration-200";
          card.innerHTML = `
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-slate-800">${step.title}</span>
              <span class="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-mono">${step.badge}</span>
            </div>
            <div class="text-[11px] text-slate-600 leading-relaxed">${step.desc}</div>
          `;
          logContainer.appendChild(card);
          logContainer.scrollTop = logContainer.scrollHeight;
        }, (idx + 1) * 350);
      });
    }

    