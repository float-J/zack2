const SCRIPT_STORAGE_KEY = 'savedScripts';
const CATEGORY_STORAGE_KEY = 'savedCategories';

let scripts = [];
let megaCategories = [];
let currentMegaFilter = '';
let currentSubFilter = '';


function normalizeScripts(scriptsArray) {
    return scriptsArray.map(scriptItem => {
        if (typeof scriptItem === 'string') {
            return { name: '常用回覆', content: scriptItem };
        }
        if (!scriptItem || typeof scriptItem !== 'object') {
            return { name: '錯誤數據', content: '內容遺失或格式錯誤' };
        }
        if (!scriptItem.name) scriptItem.name = '常用回覆';
        if (!scriptItem.content) scriptItem.content = scriptItem.script || ''; // 兼容舊的 "script" 欄位
        
        return { name: scriptItem.name, content: scriptItem.content };
    });
}


function initializeData() {
    scripts = JSON.parse(localStorage.getItem(SCRIPT_STORAGE_KEY)) || [];
    megaCategories = JSON.parse(localStorage.getItem(CATEGORY_STORAGE_KEY));

    // --- 預設數據初始化 (僅在 LocalStorage 為空時執行) ---
    if (!megaCategories || megaCategories.length === 0) {
        megaCategories = [
            { mega: '售前諮詢', categories: ['價格相關', '產品特性'] },
            { mega: '技術支援', categories: ['帳號問題', '故障排除', '軟體下載'] }
        ];
        
        scripts = [
            { id: Date.now() + 1, megaCategory: '售前諮詢', category: '價格相關', subcategory: '一般報價流程', scripts: [{name: '報價引導', content: '您好，關於價格部分，我會請專人與您聯繫。'}, {name: '聯繫方式', content: '請問方便留下您的電子郵件或電話號碼嗎？'}] },
            { id: Date.now() + 2, megaCategory: '售前諮詢', category: '價格相關', subcategory: '特價活動說明', scripts: [{name: '活動期限', content: '目前正在進行限時優惠活動，折扣截止日期為本月底。'}, {name: '行動呼籲', content: '請盡快完成訂購以享受優惠。'}] },
            { id: Date.now() + 3, megaCategory: '售前諮詢', category: '產品特性', subcategory: '產品 A 功能說明', scripts: [{name: '主要優勢', content: '產品 A 的核心優勢在於其獨特的雲端同步技術。'}, {name: '相容性', content: '它支援所有主流瀏覽器，無需安裝任何軟體。'}] },
            { id: Date.now() + 4, megaCategory: '技術支援', category: '帳號問題', subcategory: '忘記密碼處理', scripts: [{name: '重設引導', content: '請點擊登入頁面的「忘記密碼」，我們將寄送重設連結到您註冊的電子郵件信箱。'}, {name: '檢查提示', content: '如果收件箱沒有，請檢查垃圾郵件匣。'}] },
            { id: Date.now() + 5, megaCategory: '技術支援', category: '故障排除', subcategory: '網路連線檢查', scripts: [{name: '步驟一', content: '請您先嘗試重啟路由器，並檢查網路線是否插緊。'}, {name: '步驟二', content: '如果問題仍未解決，請提供您的 IP 地址以便我們進一步追蹤。'}] }
        ];
        
        // 為了測試 20 個索引項目，新增一些話術區塊
        for (let i = 6; i <= 25; i++) {
            scripts.push({ 
                id: Date.now() + i, 
                megaCategory: '售前諮詢', 
                category: '產品特性', 
                subcategory: `功能 F${i - 5} 說明`, 
                scripts: [{name: '簡介', content: `這是關於功能 F${i - 5} 的簡短描述。`}]
            });
        }
        
        localStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(scripts));
        localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(megaCategories));
    }

    // --- 數據遷移/正規化 ---
    scripts.forEach((s, i) => {
        if (!s.id) {
            s.id = Date.now() + Math.floor(Math.random() * 1000) + i;
        }
        // 確保每個區塊內的 scripts 列表都經過正規化處理
        s.scripts = normalizeScripts(s.scripts || []);
    });
    
    localStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(scripts));

    const initialMega = megaCategories.length > 0 ? megaCategories[0] : null;
    currentMegaFilter = initialMega ? initialMega.mega : '';

    const initialSub = initialMega && initialMega.categories.length > 0 ? initialMega.categories[0] : '';
    currentSubFilter = initialSub;
}


// -----------------------------------------------------
// 數據操作與持久化/篩選
// -----------------------------------------------------

function saveScripts() {
    localStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(scripts));
    renderScripts();
}

function saveMegaCategories() {
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(megaCategories));
    updateMegaCategoryButtons();
    renderTabs();
}

function setMegaFilter(mega) {
    currentMegaFilter = mega;
    const megaObj = megaCategories.find(m => m.mega === mega);
    currentSubFilter = megaObj && megaObj.categories.length > 0 ? megaObj.categories[0] : '';
    renderScripts();
}

function setSubFilter(sub) {
    currentSubFilter = sub;
    renderScripts();
}

// -----------------------------------------------------
// 崗位分類管理 (Mega Filter)
// -----------------------------------------------------

function addMegaCategory() {
    const newMegaCat = prompt('請輸入新的崗位分類名稱：').trim();
    if (!newMegaCat) return;
    
    if (megaCategories.some(m => m.mega === newMegaCat)) {
        alert(`崗位分類「${newMegaCat}」已存在！`);
        return;
    }
    
    const defaultCategory = '預設話術';
    const defaultBlockTitle = '歡迎語/預設回覆';
    const defaultName = '歡迎語';
    const defaultScript = '您好，請問有什麼需要為您服務的嗎？';
    
    megaCategories.push({ mega: newMegaCat, categories: [defaultCategory] });
    
    scripts.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        megaCategory: newMegaCat,
        category: defaultCategory,
        subcategory: defaultBlockTitle,
        scripts: [{name: defaultName, content: defaultScript}]
    });
    
    currentMegaFilter = newMegaCat;
    currentSubFilter = defaultCategory;
    saveMegaCategories();
    saveScripts();
}

function updateMegaCategoryButtons() {
    const buttonContainer = document.getElementById('megaCategoryButtons');
    buttonContainer.innerHTML = '';

    if (megaCategories.length === 0) {
        buttonContainer.innerHTML = `<p style="color: #888; font-size: 0.9em;">點擊 ➕ 新增第一個崗位</p>`;
        return;
    }

    megaCategories.sort((a, b) => a.mega.localeCompare(b.mega, 'zh-Hant')).forEach(megaObj => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'mega-category-item';

        const button = document.createElement('button');
        const scriptCount = scripts.filter(s => s.megaCategory === megaObj.mega).length;
        const megaName = megaObj.mega;

        button.textContent = `${megaName} (${scriptCount})`;
        button.className = `mega-category-button ${currentMegaFilter === megaName ? 'active' : ''}`;
        button.onclick = () => setMegaFilter(megaName);

        itemDiv.appendChild(button);

        const controlsGroup = document.createElement('div');
        controlsGroup.className = 'edit-controls-group';
        
        const encodedMegaName = encodeURIComponent(megaName).replace(/'/g, "\\'");

        const renameButton = document.createElement('button');
        renameButton.textContent = '✏️';
        renameButton.className = 'rename-btn';
        renameButton.title = `重新命名：${megaName}`;
        renameButton.onclick = (e) => { e.stopPropagation(); renameMegaCategory(decodeURIComponent(encodedMegaName)); };
        controlsGroup.appendChild(renameButton);

        const deleteButton = document.createElement('button');
        deleteButton.textContent = '🗑️';
        deleteButton.className = 'delete-btn';
        deleteButton.title = `刪除分類：${megaName}`;
        deleteButton.onclick = (e) => { e.stopPropagation(); deleteMegaCategory(decodeURIComponent(encodedMegaName)); };
        controlsGroup.appendChild(deleteButton);
        
        itemDiv.appendChild(controlsGroup);
        buttonContainer.appendChild(itemDiv);
    });
}

function deleteMegaCategory(megaToDelete) {
    if (!confirm(`確定刪除崗位分類「${megaToDelete}」嗎？這將會刪除其下所有話術！`)) {
        return;
    }
    
    scripts = scripts.filter(s => s.megaCategory !== megaToDelete);
    megaCategories = megaCategories.filter(m => m.mega !== megaToDelete);
    
    if (currentMegaFilter === megaToDelete) {
        currentMegaFilter = megaCategories.length > 0 ? megaCategories[0].mega : '';
        const newMegaObj = megaCategories.length > 0 ? megaCategories[0] : null;
        currentSubFilter = newMegaObj && newMegaObj.categories.length > 0 ? newMegaObj.categories[0] : '';
    }
    
    saveMegaCategories();
    saveScripts();
}

function renameMegaCategory(oldName) {
    const newName = prompt(`重新命名崗位分類「${oldName}」為：`, oldName);
    if (!newName || newName === oldName) return;
    
    if (megaCategories.some(m => m.mega === newName)) {
        alert(`崗位分類「${newName}」已存在！`);
        return;
    }

    // 1. 更新 scripts 中的 megaCategory
    scripts.filter(s => s.megaCategory === oldName).forEach(s => s.megaCategory = newName);

    // 2. 更新 megaCategories 列表
    const megaObj = megaCategories.find(m => m.mega === oldName);
    if (megaObj) {
        megaObj.mega = newName;
    }

    // 3. 更新當前篩選器
    if (currentMegaFilter === oldName) {
        currentMegaFilter = newName;
    }
    
    saveMegaCategories();
    saveScripts();
}

// -----------------------------------------------------
// 分頁 (Sub Category) 管理
// -----------------------------------------------------

function addSubCategory() {
    if (!currentMegaFilter) {
        alert('請先新增一個崗位分類 (Mega Category)。');
        return;
    }
    
    const newSubCat = prompt(`在「${currentMegaFilter}」下，請輸入新的話術分頁名稱：`).trim();
    if (!newSubCat) return;

    const megaObj = megaCategories.find(m => m.mega === currentMegaFilter);
    if (!megaObj) return;

    if (megaObj.categories.includes(newSubCat)) {
        alert(`分頁名稱「${newSubCat}」已存在於此崗位！`);
        return;
    }

    // 1. 新增到 megaCategories
    megaObj.categories.push(newSubCat);
    
    // 2. 新增一個預設的話術區塊
    const defaultBlockTitle = '預設區塊標題';
    const defaultName = '回覆 1';
    const defaultScript = `這是「${newSubCat}」分頁下的第一條話術。`;
    
    scripts.push({
        id: Date.now() + Math.floor(Math.random() * 1000),
        megaCategory: currentMegaFilter,
        category: newSubCat,
        subcategory: defaultBlockTitle,
        scripts: [{name: defaultName, content: defaultScript}]
    });
    
    // 3. 更新篩選器
    currentSubFilter = newSubCat;
    
    saveMegaCategories();
    saveScripts();
}

function renderTabs() {
    const tabContainer = document.getElementById('subCategoryTabs');
    tabContainer.innerHTML = '';
    
    const megaObj = megaCategories.find(m => m.mega === currentMegaFilter);
    
    if (!megaObj || megaObj.categories.length === 0) {
        tabContainer.innerHTML = `
            <div id="tabButtonsContainer">
                <p style="color: #999; margin: 0;">此崗位尚無話術分頁</p>
            </div>
            <div class="tab-controls-group">
                <button class="management-btn" id="addTabButton" onclick="addSubCategory();">➕ 新增分頁</button>
            </div>
        `;
        currentSubFilter = '';
        return;
    }

    // Tab Buttons
    const tabButtonsContainer = document.createElement('div');
    tabButtonsContainer.id = 'tabButtonsContainer';
    tabContainer.appendChild(tabButtonsContainer);
    
    const categories = megaObj.categories;
    
    if (!categories.includes(currentSubFilter)) {
        currentSubFilter = categories[0];
    }
    
    categories.forEach(cat => {
        const button = document.createElement('button');
        button.textContent = cat;
        button.className = `tab-button ${currentSubFilter === cat ? 'active' : ''}`;
        button.onclick = () => setSubFilter(cat);
        tabButtonsContainer.appendChild(button);
    });
    
    // Tab Controls (Management)
    const controlsGroup = document.createElement('div');
    controlsGroup.className = 'tab-controls-group';
    
    const addTabButton = document.createElement('button');
    addTabButton.id = 'addTabButton';
    addTabButton.className = 'management-btn';
    addTabButton.textContent = '➕ 新增分頁';
    addTabButton.onclick = () => addSubCategory();
    controlsGroup.appendChild(addTabButton);

    const manageTabButton = document.createElement('button');
    manageTabButton.id = 'manageTabButton';
    manageTabButton.className = 'management-btn';
    manageTabButton.textContent = '🛠️ 管理分頁';
    manageTabButton.onclick = () => openTabManager();
    controlsGroup.appendChild(manageTabButton);
    
    const manageBlockButton = document.createElement('button');
    manageBlockButton.id = 'manageBlockButton';
    manageBlockButton.className = 'management-btn';
    manageBlockButton.textContent = '🧱 管理區塊';
    manageBlockButton.onclick = () => openBlockManager();
    controlsGroup.appendChild(manageBlockButton);
    
    tabContainer.appendChild(controlsGroup);
}

// -----------------------------------------------------
// 話術分頁管理 Modal
// -----------------------------------------------------

function openTabManager() {
    document.getElementById('modalMegaFilterTitle').textContent = currentMegaFilter;
    renderModalTabList();
    document.getElementById('tabManagementModal').style.display = 'block';
    document.getElementById('tabModalOverlay').style.display = 'block';
}

function closeTabManager() {
    document.getElementById('tabManagementModal').style.display = 'none';
    document.getElementById('tabModalOverlay').style.display = 'none';
    saveMegaCategories(); // 確保關閉時保存變動
}

function renderModalTabList() {
    const listContainer = document.getElementById('modalTabList');
    listContainer.innerHTML = '';
    
    const megaObj = megaCategories.find(m => m.mega === currentMegaFilter);
    if (!megaObj) return;
    
    // 複製並排序 (不影響原始資料順序)
    const sortedCategories = [...megaObj.categories].sort((a, b) => a.localeCompare(b, 'zh-Hant'));

    sortedCategories.forEach(cat => {
        const item = document.createElement('div');
        item.className = 'modal-item';
        
        const titleSpan = document.createElement('span');
        titleSpan.textContent = cat;
        item.appendChild(titleSpan);
        
        const controls = document.createElement('div');
        controls.className = 'modal-controls';
        
        const encodedCat = encodeURIComponent(cat).replace(/'/g, "\\'");
        
        const renameBtn = document.createElement('button');
        renameBtn.textContent = '✏️ 重新命名';
        renameBtn.className = 'rename-btn';
        renameBtn.onclick = () => renameSubCategory(decodeURIComponent(encodedCat));
        controls.appendChild(renameBtn);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '🗑️ 刪除';
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = () => deleteSubCategory(decodeURIComponent(encodedCat));
        controls.appendChild(deleteBtn);
        
        item.appendChild(controls);
        listContainer.appendChild(item);
    });
}

function deleteSubCategory(subToDelete) {
    if (!confirm(`確定刪除分頁「${subToDelete}」嗎？這將會刪除此分頁下所有話術區塊！`)) {
        return;
    }
    
    const megaObj = megaCategories.find(m => m.mega === currentMegaFilter);
    if (!megaObj) return;

    // 1. 刪除話術區塊
    scripts = scripts.filter(s => !(s.megaCategory === currentMegaFilter && s.category === subToDelete));
    
    // 2. 刪除分頁
    megaObj.categories = megaObj.categories.filter(c => c !== subToDelete);
    
    // 3. 更新篩選器
    if (currentSubFilter === subToDelete) {
        currentSubFilter = megaObj.categories.length > 0 ? megaObj.categories[0] : '';
    }
    
    renderModalTabList();
    saveScripts(); // 隱含 saveMegaCategories();
}

function renameSubCategory(oldName) {
    const newName = prompt(`在「${currentMegaFilter}」下，重新命名分頁「${oldName}」為：`, oldName);
    if (!newName || newName === oldName) return;
    
    const megaObj = megaCategories.find(m => m.mega === currentMegaFilter);
    if (!megaObj) return;
    
    if (megaObj.categories.includes(newName)) {
        alert(`分頁名稱「${newName}」已存在於此崗位！`);
        return;
    }

    // 1. 更新 scripts 中的 category
    scripts.filter(s => s.megaCategory === currentMegaFilter && s.category === oldName).forEach(s => s.category = newName);

    // 2. 更新 megaCategories 列表
    const index = megaObj.categories.indexOf(oldName);
    if (index !== -1) {
        megaObj.categories[index] = newName;
    }

    // 3. 更新當前篩選器
    if (currentSubFilter === oldName) {
        currentSubFilter = newName;
    }
    
    renderModalTabList();
    saveMegaCategories();
    saveScripts();
}

// -----------------------------------------------------
// 區塊管理 Modal
// -----------------------------------------------------

function openBlockManager() {
    if (!currentSubFilter) {
        alert('請先新增一個話術分頁。');
        return;
    }
    document.getElementById('modalBlockFilterTitle').textContent = currentSubFilter;
    renderModalBlockList();
    document.getElementById('blockManagementModal').style.display = 'block';
    document.getElementById('blockModalOverlay').style.display = 'block';
}

function closeBlockManager() {
    document.getElementById('blockManagementModal').style.display = 'none';
    document.getElementById('blockModalOverlay').style.display = 'none';
    saveScripts(); // 確保關閉時保存變動
}

function renderModalBlockList() {
    const listContainer = document.getElementById('modalBlockList');
    listContainer.innerHTML = '';

    const filteredBlocks = scripts
        .filter(s => s.megaCategory === currentMegaFilter && s.category === currentSubFilter)
        .sort((a, b) => a.subcategory.localeCompare(b.subcategory, 'zh-Hant')); // 依標題排序

    if (filteredBlocks.length === 0) {
        listContainer.innerHTML = `<p style="color: #999; padding: 20px 0; text-align: center;">此分頁下沒有區塊。</p>`;
        return;
    }
    
    const currentBlockIds = filteredBlocks.map(b => b.id);
    
    filteredBlocks.forEach((block, index) => {
        const item = document.createElement('div');
        item.className = 'modal-item';
        
        const titleSpan = document.createElement('span');
        titleSpan.textContent = block.subcategory;
        item.appendChild(titleSpan);
        
        const controls = document.createElement('div');
        controls.className = 'modal-controls';
        
        const moveUpBtn = document.createElement('button');
        moveUpBtn.textContent = '🔼 上移';
        moveUpBtn.className = 'move-btn';
        moveUpBtn.disabled = index === 0;
        moveUpBtn.onclick = () => moveScriptBlock(block.id, 'up', currentBlockIds);
        controls.appendChild(moveUpBtn);
        
        const moveDownBtn = document.createElement('button');
        moveDownBtn.textContent = '🔽 下移';
        moveDownBtn.className = 'move-btn';
        moveDownBtn.disabled = index === filteredBlocks.length - 1;
        moveDownBtn.onclick = () => moveScriptBlock(block.id, 'down', currentBlockIds);
        controls.appendChild(moveDownBtn);
        
        const renameBtn = document.createElement('button');
        renameBtn.textContent = '✏️ 重新命名';
        renameBtn.className = 'rename-btn';
        renameBtn.onclick = () => renameScriptBlock(block.id);
        controls.appendChild(renameBtn);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '🗑️ 刪除';
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = () => deleteScriptBlock(block.id);
        controls.appendChild(deleteBtn);
        
        item.appendChild(controls);
        listContainer.appendChild(item);
    });
}

function moveScriptBlock(blockId, direction, currentBlockIds) {
    const targetIndex = scripts.findIndex(s => s.id === blockId);
    if (targetIndex === -1) return;

    // 1. 找出當前篩選器下的所有區塊 (包含順序)
    const blockOrder = scripts.map(s => s.id);
    
    // 2. 找出目標區塊在當前過濾列表中的索引
    const currentIndex = currentBlockIds.indexOf(blockId);
    if (currentIndex === -1) return;
    
    let newIndex = currentIndex;
    if (direction === 'up' && currentIndex > 0) {
        newIndex = currentIndex - 1;
    } else if (direction === 'down' && currentIndex < currentBlockIds.length - 1) {
        newIndex = currentIndex + 1;
    } else {
        return; // 無需移動
    }
    
    // 3. 獲取要交換的目標 ID
    const swapBlockId = currentBlockIds[newIndex];
    const swapTargetIndex = scripts.findIndex(s => s.id === swapBlockId);
    if (swapTargetIndex === -1) return;
    
    // 4. 在主 scripts 陣列中交換位置
    [scripts[targetIndex], scripts[swapTargetIndex]] = [scripts[swapTargetIndex], scripts[targetIndex]];

    // 5. 更新視圖
    renderModalBlockList();
    saveScripts();
}

function renameScriptBlock(blockId) {
    const block = scripts.find(s => s.id === blockId);
    if (!block) return;
    
    const newName = prompt(`重新命名區塊「${block.subcategory}」為：`, block.subcategory);
    if (!newName || newName === block.subcategory) return;
    
    block.subcategory = newName;
    renderModalBlockList();
    saveScripts();
}

function deleteScriptBlock(blockId) {
    const block = scripts.find(s => s.id === blockId);
    if (!block) return;
    
    if (!confirm(`確定刪除區塊「${block.subcategory}」嗎？`)) {
        return;
    }
    
    scripts = scripts.filter(s => s.id !== blockId);
    renderModalBlockList();
    saveScripts();
}


// -----------------------------------------------------
// 話術區塊/話術行 增刪改
// -----------------------------------------------------

function promptAddNewScriptBlock() {
    if (!currentSubFilter) {
        alert('請先選擇或新增一個話術分頁。');
        return;
    }
    
    const newBlockTitle = prompt('請輸入新的話術區塊標題：').trim();
    if (!newBlockTitle) return;

    const newScriptBlock = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        megaCategory: currentMegaFilter,
        category: currentSubFilter,
        subcategory: newBlockTitle,
        scripts: [{ name: '回覆 1', content: '請在此編輯第一條話術內容。' }]
    };

    scripts.push(newScriptBlock);
    
    // 關閉區塊管理 Modal (如果開著) 並儲存
    closeBlockManager(); 
    saveScripts();
    
    // 平滑滾動到新增的區塊
    setTimeout(() => {
        const newBlock = document.getElementById(`script-${newScriptBlock.id}`);
        if (newBlock) {
            newBlock.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, 100); 
}

function promptAddScriptLine(blockId) {
    const block = scripts.find(s => s.id === blockId);
    if (!block) return;

    const newName = prompt('請輸入新的話術名稱 (例如: 產品名稱)：').trim();
    if (!newName) return;
    
    const newContent = prompt('請輸入話術內容：').trim();
    if (!newContent) return;
    
    block.scripts.push({ name: newName, content: newContent });
    saveScripts();
}

function promptEditScriptLine(blockId, scriptIndex) {
    const block = scripts.find(s => s.id === blockId);
    if (!block || !block.scripts[scriptIndex]) return;
    
    const oldName = block.scripts[scriptIndex].name;
    const oldContent = block.scripts[scriptIndex].content;

    const newName = prompt(`編輯話術名稱「${oldName}」為：`, oldName).trim();
    if (!newName) return; 

    const newContent = prompt(`編輯話術「${oldName}」的內容：`, oldContent).trim();
    if (!newContent) return;
    
    block.scripts[scriptIndex].name = newName;
    block.scripts[scriptIndex].content = newContent;
    saveScripts();
}

function deleteScriptLine(blockId, scriptIndex) {
    const block = scripts.find(s => s.id === blockId);
    if (!block || !block.scripts[scriptIndex]) return;

    if (!confirm(`確定刪除「${block.scripts[scriptIndex].name}」這條話術嗎？`)) {
        return;
    }

    block.scripts.splice(scriptIndex, 1);
    
    // 如果區塊內已無話術，則也刪除此區塊
    if (block.scripts.length === 0) {
        scripts = scripts.filter(s => s.id !== blockId);
    }
    
    saveScripts();
}

// -----------------------------------------------------
// 渲染主畫面
// -----------------------------------------------------

function renderScripts() {
    // 1. 更新側邊欄 (以確保總數正確)
    updateMegaCategoryButtons();
    
    // 2. 更新分頁按鈕
    renderTabs();

    // 3. 篩選話術區塊
    const filteredScripts = scripts.filter(s => 
        s.megaCategory === currentMegaFilter && 
        s.category === currentSubFilter
    );

    // 4. 渲染索引列表
    renderBlockIndex(filteredScripts);
    
    // 5. 渲染話術區塊列表
    const scriptsList = document.getElementById('scriptsList');
    scriptsList.innerHTML = '';
    
    if (filteredScripts.length === 0) {
        scriptsList.innerHTML = `
            <div class="no-scripts-placeholder">
                <p>此分頁尚無話術區塊。</p>
                <button class="add-first-block-btn" onclick="promptAddNewScriptBlock()">➕ 新增第一個區塊</button>
            </div>
        `;
        return;
    }

    filteredScripts.forEach(block => {
        const blockDiv = document.createElement('div');
        blockDiv.className = 'script-item';
        blockDiv.id = `script-${block.id}`;

        // 區塊標頭與控制
        const header = document.createElement('div');
        header.className = 'script-header';
        
        const h3 = document.createElement('h3');
        h3.textContent = block.subcategory;
        header.appendChild(h3);
        
        const controlsBar = document.createElement('div');
        controlsBar.className = 'block-controls-bar';
        
        const renameBtn = document.createElement('button');
        renameBtn.textContent = '✏️';
        renameBtn.title = '重新命名區塊標題';
        renameBtn.onclick = () => renameScriptBlock(block.id);
        controlsBar.appendChild(renameBtn);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = '🗑️';
        deleteBtn.title = '刪除整個區塊';
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = () => deleteScriptBlock(block.id);
        controlsBar.appendChild(deleteBtn);
        
        header.appendChild(controlsBar);
        blockDiv.appendChild(header);

        // 話術行列表
        block.scripts.forEach((scriptLine, index) => {
            const lineContainer = document.createElement('div');
            lineContainer.className = 'script-line-container';
            
            const nameDiv = document.createElement('div');
            nameDiv.className = 'script-name';
            nameDiv.textContent = scriptLine.name;
            nameDiv.onclick = () => copyText(scriptLine.content, nameDiv, lineContainer.querySelector('.script-text'));
            lineContainer.appendChild(nameDiv);
            
            const textDiv = document.createElement('div');
            textDiv.className = 'script-text';
            textDiv.innerHTML = scriptLine.content.replace(/\n/g, '<br>');
            textDiv.onclick = () => copyText(scriptLine.content, textDiv, nameDiv);
            lineContainer.appendChild(textDiv);
            
            // 話術行控制
            const lineControls = document.createElement('div');
            lineControls.className = 'script-line-controls';
            
            const editBtn = document.createElement('button');
            editBtn.textContent = '✏️';
            editBtn.title = '編輯話術行';
            editBtn.className = 'edit-btn';
            editBtn.onclick = () => promptEditScriptLine(block.id, index);
            lineControls.appendChild(editBtn);
            
            const deleteLineBtn = document.createElement('button');
            deleteLineBtn.textContent = '🗑️';
            deleteLineBtn.title = '刪除話術行';
            deleteLineBtn.className = 'delete-btn';
            deleteLineBtn.onclick = () => deleteScriptLine(block.id, index);
            lineControls.appendChild(deleteLineBtn);
            
            lineContainer.appendChild(lineControls);
            blockDiv.appendChild(lineContainer);
        });

        // 新增話術行按鈕
        const addLineBtn = document.createElement('button');
        addLineBtn.className = 'add-script-in-block-btn';
        addLineBtn.textContent = '➕ 新增一條話術';
        addLineBtn.onclick = () => promptAddScriptLine(block.id);
        blockDiv.appendChild(addLineBtn);

        scriptsList.appendChild(blockDiv);
    });
}

function renderBlockIndex(filteredScripts) {
    const indexContainer = document.getElementById('blockIndexContainer');
    indexContainer.innerHTML = '';
    
    if (filteredScripts.length === 0) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'block-index-wrapper';
    
    const h4 = document.createElement('h4');
    h4.textContent = `本分頁 (${filteredScripts.length} 個區塊) 索引`;
    wrapper.appendChild(h4);
    
    const list = document.createElement('div');
    list.className = 'index-list';
    
    filteredScripts.forEach(block => {
        const item = document.createElement('a');
        item.href = `#script-${block.id}`;
        item.className = 'block-index-item';
        item.textContent = block.subcategory;
        list.appendChild(item);
    });
    
    wrapper.appendChild(list);
    indexContainer.appendChild(wrapper);
}

// -----------------------------------------------------
// 輔助功能 (複製/匯出/匯入/滾動)
// -----------------------------------------------------

function copyText(text, targetElement, companionElement) {
    if (!text) return;

    navigator.clipboard.writeText(text).then(() => {
        // 顯示複製訊息
        const copyMessage = document.getElementById('copy-message');
        copyMessage.textContent = `已複製「${text.substring(0, 15)}...」`;
        copyMessage.style.display = 'block';

        // 暫時修改樣式
        targetElement.classList.add('copied');
        if (companionElement) {
            companionElement.classList.add('copied');
        }

        setTimeout(() => {
            copyMessage.style.display = 'none';
            targetElement.classList.remove('copied');
            if (companionElement) {
                companionElement.classList.remove('copied');
            }
        }, 1500);
    }).catch(err => {
        console.error('複製失敗: ', err);
        alert('複製失敗，請檢查瀏覽器權限或手動複製。');
    });
}

function exportData() {
    const data = {
        version: '1.0',
        megaCategories: megaCategories,
        scripts: scripts
    };
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `快捷話術_${new Date().toLocaleDateString('zh-TW').replace(/\//g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    alert('資料已匯出！');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (!confirm('匯入資料將覆蓋所有現有話術！確定要繼續嗎？')) {
        // 清除檔案輸入框，避免下次再次觸發
        event.target.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);

            if (importedData.megaCategories && importedData.scripts) {
                // 1. 設置新數據
                megaCategories = importedData.megaCategories;
                scripts = normalizeScripts(importedData.scripts); // 確保導入的 scripts 格式正確
                
                // 2. 儲存新數據
                localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(megaCategories));
                localStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(scripts));
                
                // 3. 重置篩選器並渲染
                const initialMega = megaCategories.length > 0 ? megaCategories[0] : null;
                currentMegaFilter = initialMega ? initialMega.mega : '';
                currentSubFilter = initialMega && initialMega.categories.length > 0 ? initialMega.categories[0] : '';

                alert('資料匯入成功！');
                renderScripts();
            } else {
                alert('匯入檔案格式不正確，請確保包含 megaCategories 和 scripts 欄位。');
            }
        } catch (error) {
            alert('解析檔案失敗，請確保是有效的 JSON 格式。');
            console.error('Import Error:', error);
        }
        // 清除檔案輸入框
        event.target.value = '';
    };

    reader.readAsText(file);
}

function scrollToTop() {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
        mainContent.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function handleScroll() {
    const mainContent = document.getElementById('main-content');
    const btn = document.getElementById('scrollToTopBtn');

    if (mainContent.scrollTop > 300) {
        btn.style.display = 'block';
    } else {
        btn.style.display = 'none';
    }
}


// -----------------------------------------------------
// 初始化
// -----------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    initializeData();
    renderScripts();
    
    // 綁定滾動事件以顯示/隱藏返回頂部按鈕
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
        mainContent.addEventListener('scroll', handleScroll);
    }
});