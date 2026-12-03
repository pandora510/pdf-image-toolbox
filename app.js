(function() {
  'use strict';

  // DOM Elements
  const modeTabs = document.querySelectorAll('.mode-tab');
  const dropZone = document.getElementById('drop-zone');
  const dropText = document.getElementById('drop-text');
  const fileInput = document.getElementById('file-input');
  const browseBtn = document.getElementById('browse-btn');
  const uploadSection = document.getElementById('upload-section');
  const settingsSection = document.getElementById('settings-section');
  const fileInfoSection = document.getElementById('file-info-section');
  const imageListSection = document.getElementById('image-list-section');
  const imageGrid = document.getElementById('image-grid');
  const actionSection = document.getElementById('action-section');
  const progressSection = document.getElementById('progress-section');
  const resultSection = document.getElementById('result-section');
  const fileNameEl = document.getElementById('file-name');
  const fileMetaEl = document.getElementById('file-meta');
  const removeBtn = document.getElementById('remove-btn');
  const convertBtn = document.getElementById('convert-btn');
  const convertBtnText = document.getElementById('convert-btn-text');
  const scaleSelect = document.getElementById('scale-select');
  const scaleSetting = document.getElementById('scale-setting');
  const formatSelect = document.getElementById('format-select');
  const formatSetting = document.getElementById('format-setting');
  const qualityInput = document.getElementById('quality-input');
  const qualityValue = document.getElementById('quality-value');
  const qualitySetting = document.getElementById('quality-setting');
  const gapInput = document.getElementById('gap-input');
  const gapSetting = document.getElementById('gap-setting');
  const pageSizeSelect = document.getElementById('page-size-select');
  const pageSizeSetting = document.getElementById('page-size-setting');
  const pageOrientationSelect = document.getElementById('page-orientation-select');
  const pageOrientationSetting = document.getElementById('page-orientation-setting');
  const pdfMarginInput = document.getElementById('pdf-margin-input');
  const pdfMarginSetting = document.getElementById('pdf-margin-setting');
  const imageModeSelect = document.getElementById('image-mode-select');
  const imageModeSetting = document.getElementById('image-mode-setting');
  const textFormatSelect = document.getElementById('text-format-select');
  const textFormatSetting = document.getElementById('text-format-setting');
  const textLayoutSelect = document.getElementById('text-layout-select');
  const textLayoutSetting = document.getElementById('text-layout-setting');
  const tableFormatSelect = document.getElementById('table-format-select');
  const tableFormatSetting = document.getElementById('table-format-setting');
  const tableMethodSelect = document.getElementById('table-method-select');
  const tableMethodSetting = document.getElementById('table-method-setting');
  const progressBar = document.getElementById('progress-bar');
  const progressPercent = document.getElementById('progress-percent');
  const progressDetail = document.getElementById('progress-detail');
  const previewImage = document.getElementById('preview-image');
  const previewPdf = document.getElementById('preview-pdf');
  const previewText = document.getElementById('preview-text');
  const previewTable = document.getElementById('preview-table');
  const imagePreviewContainer = document.getElementById('image-preview-container');
  const pdfPreviewContainer = document.getElementById('pdf-preview-container');
  const textPreviewContainer = document.getElementById('text-preview-container');
  const tablePreviewContainer = document.getElementById('table-preview-container');
  const downloadBtn = document.getElementById('download-btn');
  const downloadBtnText = document.getElementById('download-btn-text');
  const restartBtn = document.getElementById('restart-btn');
  const resultSize = document.getElementById('result-size');
  const resultPages = document.getElementById('result-pages');
  const resultFilesize = document.getElementById('result-filesize');
  const tableStats = document.getElementById('table-stats');
  const copyTextBtn = document.getElementById('copy-text-btn');
  const addMoreBtn = document.getElementById('add-more-btn');
  const clearAllBtn = document.getElementById('clear-all-btn');
  const outputModeSelect = document.getElementById('output-mode-select');
  const outputModeSetting = document.getElementById('output-mode-setting');
  const pagesPreviewContainer = document.getElementById('pages-preview-container');
  const pagesGrid = document.getElementById('pages-grid');
  const selectAllBtn = document.getElementById('select-all-btn');
  const downloadSelectedBtn = document.getElementById('download-selected-btn');
  const imageModal = document.getElementById('image-modal');
  const modalImage = document.getElementById('modal-image');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalPrevBtn = document.getElementById('modal-prev-btn');
  const modalNextBtn = document.getElementById('modal-next-btn');
  const modalPageInfo = document.getElementById('modal-page-info');
  const modalSizeInfo = document.getElementById('modal-size-info');
  const modalDownloadBtn = document.getElementById('modal-download-btn');
  const modalBackdrop = document.querySelector('.image-modal-backdrop');

  // State
  let currentMode = 'pdf-to-image';
  let currentFile = null;
  let pdfDoc = null;
  let imageFiles = [];
  let resultBlob = null;
  let resultFileName = '';
  let resultText = '';
  let resultTableData = [];
  let draggedItem = null;
  let pageImages = []; // Array of { dataUrl, blob, width, height, pageNum }
  let selectedPageIndices = new Set();
  let currentModalPageIndex = 0;

  // Configure PDF.js worker
  if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  // Initialize
  function init() {
    setupEventListeners();
    updateModeUI();
  }

  function setupEventListeners() {
    // Mode tabs
    modeTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        switchMode(tab.dataset.mode);
      });
    });

    // File input
    browseBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);

    // Drag and drop on drop zone
    dropZone.addEventListener('dragover', handleDragOver);
    dropZone.addEventListener('dragleave', handleDragLeave);
    dropZone.addEventListener('drop', handleDrop);
    dropZone.addEventListener('click', () => fileInput.click());

    // Remove file
    removeBtn.addEventListener('click', resetApp);

    // Convert button
    convertBtn.addEventListener('click', handleConvert);

    // Quality slider
    qualityInput.addEventListener('input', () => {
      qualityValue.textContent = Math.round(qualityInput.value * 100) + '%';
    });

    // Output mode change
    outputModeSelect.addEventListener('change', updatePdfToImageUI);

    // Download button
    downloadBtn.addEventListener('click', downloadResult);

    // Restart button
    restartBtn.addEventListener('click', resetApp);

    // Image mode buttons
    addMoreBtn.addEventListener('click', () => fileInput.click());
    clearAllBtn.addEventListener('click', clearAllImages);

    // Copy text button
    copyTextBtn.addEventListener('click', copyTextToClipboard);

    // Pages mode buttons
    selectAllBtn.addEventListener('click', toggleSelectAll);
    downloadSelectedBtn.addEventListener('click', downloadSelectedPages);

    // Image modal
    modalCloseBtn.addEventListener('click', closeImageModal);
    modalBackdrop.addEventListener('click', closeImageModal);
    modalPrevBtn.addEventListener('click', showPrevModalPage);
    modalNextBtn.addEventListener('click', showNextModalPage);
    modalDownloadBtn.addEventListener('click', downloadCurrentModalPage);
    document.addEventListener('keydown', handleModalKeydown);
  }

  function switchMode(mode) {
    if (currentMode === mode) return;
    currentMode = mode;

    modeTabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.mode === mode);
    });

    resetApp();
    updateModeUI();
  }

  function updateModeUI() {
    // Hide all settings
    outputModeSetting.style.display = 'none';
    scaleSetting.style.display = 'none';
    formatSetting.style.display = 'none';
    qualitySetting.style.display = 'none';
    gapSetting.style.display = 'none';
    pageSizeSetting.style.display = 'none';
    pageOrientationSetting.style.display = 'none';
    pdfMarginSetting.style.display = 'none';
    imageModeSetting.style.display = 'none';
    textFormatSetting.style.display = 'none';
    textLayoutSetting.style.display = 'none';
    tableFormatSetting.style.display = 'none';
    tableMethodSetting.style.display = 'none';

    const isPdfMode = currentMode === 'pdf-to-image' || currentMode === 'pdf-to-text' || currentMode === 'pdf-to-table';
    const isImageInputMode = currentMode === 'image-stitch' || currentMode === 'image-to-pdf';

    if (currentMode === 'pdf-to-image') {
      dropText.textContent = '拖拽 PDF 文件到此处';
      fileInput.accept = '.pdf';
      fileInput.multiple = false;
      outputModeSetting.style.display = '';
      scaleSetting.style.display = '';
      formatSetting.style.display = '';
      qualitySetting.style.display = '';
      gapSetting.style.display = '';
      updatePdfToImageUI();
    } else if (currentMode === 'image-stitch') {
      dropText.textContent = '拖拽图片到此处';
      fileInput.accept = 'image/*';
      fileInput.multiple = true;
      formatSetting.style.display = '';
      qualitySetting.style.display = '';
      gapSetting.style.display = '';
      convertBtnText.textContent = '开始拼接';
      downloadBtnText.textContent = '下载长图';
    } else if (currentMode === 'image-to-pdf') {
      dropText.textContent = '拖拽图片到此处';
      fileInput.accept = 'image/*';
      fileInput.multiple = true;
      pageSizeSetting.style.display = '';
      pageOrientationSetting.style.display = '';
      pdfMarginSetting.style.display = '';
      imageModeSetting.style.display = '';
      convertBtnText.textContent = '生成 PDF';
      downloadBtnText.textContent = '下载 PDF';
    } else if (currentMode === 'pdf-to-text') {
      dropText.textContent = '拖拽 PDF 文件到此处';
      fileInput.accept = '.pdf';
      fileInput.multiple = false;
      textFormatSetting.style.display = '';
      textLayoutSetting.style.display = '';
      convertBtnText.textContent = '提取文本';
      downloadBtnText.textContent = '下载文本';
    } else if (currentMode === 'pdf-to-table') {
      dropText.textContent = '拖拽 PDF 文件到此处';
      fileInput.accept = '.pdf';
      fileInput.multiple = false;
      tableFormatSetting.style.display = '';
      tableMethodSetting.style.display = '';
      convertBtnText.textContent = '提取表格';
      downloadBtnText.textContent = '下载表格';
    }
  }

  function handleDragOver(e) {
    e.preventDefault();
    dropZone.classList.add('dragover');
  }

  function handleDragLeave(e) {
    e.preventDefault();
    dropZone.classList.remove('dragover');
  }

  function handleDrop(e) {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFiles(files);
  }

  function handleFileSelect(e) {
    const files = e.target.files;
    if (files.length > 0) handleFiles(files);
  }

  function handleFiles(files) {
    if (currentMode === 'image-stitch' || currentMode === 'image-to-pdf') {
      handleImageFiles(files);
    } else {
      handlePdfFile(files[0]);
    }
  }

  // ---------- PDF File Handling (shared) ----------

  function handlePdfFile(file) {
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      alert('请选择 PDF 文件');
      return;
    }

    currentFile = file;
    fileNameEl.textContent = file.name;
    fileMetaEl.textContent = `正在加载... · ${formatFileSize(file.size)}`;

    uploadSection.style.display = 'none';
    fileInfoSection.style.display = 'block';
    settingsSection.style.display = 'block';
    actionSection.style.display = 'block';
    progressSection.style.display = 'none';
    resultSection.style.display = 'none';
    imageListSection.style.display = 'none';
    convertBtn.disabled = true;

    loadPdfInfo(file);
  }

  async function loadPdfInfo(file) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      pdfDoc = await loadingTask.promise;
      fileMetaEl.textContent = `${pdfDoc.numPages} 页 · ${formatFileSize(file.size)}`;
      convertBtn.disabled = false;
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('无法加载 PDF 文件，请确认文件是否损坏');
      resetApp();
    }
  }

  // ---------- PDF to Long Image ----------

  function updatePdfToImageUI() {
    const outputMode = outputModeSelect.value;
    if (outputMode === 'pages') {
      convertBtnText.textContent = '逐页导出';
      downloadBtnText.textContent = '下载全部';
      gapSetting.style.display = 'none';
    } else {
      convertBtnText.textContent = '开始转换';
      downloadBtnText.textContent = '下载长图';
      gapSetting.style.display = '';
    }
  }

  async function convertPdfToLongImage() {
    if (!pdfDoc) return;

    const outputMode = outputModeSelect.value;
    const scale = parseFloat(scaleSelect.value);
    const format = formatSelect.value;
    const quality = parseFloat(qualityInput.value);
    const gap = parseInt(gapInput.value) || 0;

    actionSection.style.display = 'none';
    progressSection.style.display = 'block';
    convertBtn.disabled = true;

    try {
      const totalPages = pdfDoc.numPages;
      const pageCanvases = [];
      let maxWidth = 0;
      let totalHeight = 0;

      for (let i = 1; i <= totalPages; i++) {
        updateProgress((i - 1) / totalPages * 0.8, `正在渲染第 ${i}/${totalPages} 页...`);
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: scale });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        if (viewport.width > maxWidth) maxWidth = viewport.width;
        totalHeight += viewport.height;
        if (i < totalPages) totalHeight += gap;

        await page.render({ canvasContext: context, viewport: viewport }).promise;
        pageCanvases.push(canvas);
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      if (outputMode === 'pages') {
        // Page-by-page mode
        updateProgress(0.85, '正在生成页面图片...');
        pageImages = [];
        selectedPageIndices = new Set();

        for (let i = 0; i < pageCanvases.length; i++) {
          const canvas = pageCanvases[i];
          const blob = await canvasToBlob(canvas, format, quality);
          const dataUrl = canvas.toDataURL(format, quality);
          pageImages.push({
            dataUrl: dataUrl,
            blob: blob,
            width: canvas.width,
            height: canvas.height,
            pageNum: i + 1
          });
          selectedPageIndices.add(i); // Default select all
          updateProgress(0.85 + (i / pageCanvases.length) * 0.12, `正在生成第 ${i + 1}/${pageCanvases.length} 张图片...`);
        }

        const baseName = currentFile.name.replace(/\.pdf$/i, '');
        resultFileName = baseName;

        updateProgress(1, '转换完成！');
        await new Promise(resolve => setTimeout(resolve, 300));
        showPagesResult(totalPages);
      } else {
        // Long image mode (original)
        updateProgress(0.85, '正在拼接长图...');
        const finalCanvas = stitchCanvases(pageCanvases, maxWidth, gap);

        updateProgress(0.97, '正在生成图片...');
        resultBlob = await canvasToBlob(finalCanvas, format, quality);

        const baseName = currentFile.name.replace(/\.pdf$/i, '');
        const ext = getExtensionFromMime(format);
        resultFileName = `${baseName}_长图.${ext}`;

        updateProgress(1, '转换完成！');
        await new Promise(resolve => setTimeout(resolve, 300));
        showImageResult(finalCanvas.width, finalCanvas.height, totalPages, '页');
      }

    } catch (error) {
      console.error('Error converting PDF:', error);
      alert('转换失败：' + error.message);
      actionSection.style.display = 'block';
      progressSection.style.display = 'none';
      convertBtn.disabled = false;
    }
  }

  // ---------- Image Stitch ----------

  function handleImageFiles(files) {
    const imageFilesArray = Array.from(files).filter(f => f.type.startsWith('image/'));
    if (imageFilesArray.length === 0) {
      alert('请选择图片文件');
      return;
    }
    loadImages(imageFilesArray);
  }

  async function loadImages(files) {
    for (const file of files) {
      try {
        const img = await loadImage(file);
        const id = Date.now() + Math.random().toString(36).substr(2, 9);
        imageFiles.push({ file, img, id });
      } catch (error) {
        console.error('Error loading image:', file.name, error);
      }
    }
    renderImageGrid();
    updateImageModeUI();
  }

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  function renderImageGrid() {
    imageGrid.innerHTML = '';
    imageFiles.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = 'image-item';
      div.draggable = true;
      div.dataset.index = index;
      div.dataset.id = item.id;

      const img = document.createElement('img');
      img.src = item.img.src;
      img.alt = item.file.name;
      img.draggable = false;

      const indexBadge = document.createElement('span');
      indexBadge.className = 'image-item-index';
      indexBadge.textContent = index + 1;

      const removeBtn = document.createElement('button');
      removeBtn.className = 'image-item-remove';
      removeBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        removeImage(item.id);
      });

      const nameLabel = document.createElement('span');
      nameLabel.className = 'image-item-name';
      nameLabel.textContent = item.file.name;

      div.appendChild(img);
      div.appendChild(indexBadge);
      div.appendChild(removeBtn);
      div.appendChild(nameLabel);

      div.addEventListener('dragstart', handleImageDragStart);
      div.addEventListener('dragend', handleImageDragEnd);
      div.addEventListener('dragover', handleImageDragOver);
      div.addEventListener('dragleave', handleImageDragLeave);
      div.addEventListener('drop', handleImageDrop);

      imageGrid.appendChild(div);
    });
  }

  function handleImageDragStart(e) {
    draggedItem = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', this.dataset.id);
  }

  function handleImageDragEnd(e) {
    this.classList.remove('dragging');
    document.querySelectorAll('.image-item').forEach(item => {
      item.classList.remove('drag-over');
    });
    draggedItem = null;
  }

  function handleImageDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (this !== draggedItem) this.classList.add('drag-over');
  }

  function handleImageDragLeave(e) {
    this.classList.remove('drag-over');
  }

  function handleImageDrop(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    if (!draggedItem || this === draggedItem) return;

    const fromIndex = parseInt(draggedItem.dataset.index);
    const toIndex = parseInt(this.dataset.index);
    const [movedItem] = imageFiles.splice(fromIndex, 1);
    imageFiles.splice(toIndex, 0, movedItem);
    renderImageGrid();
  }

  function removeImage(id) {
    const item = imageFiles.find(i => i.id === id);
    if (item) URL.revokeObjectURL(item.img.src);
    imageFiles = imageFiles.filter(item => item.id !== id);
    renderImageGrid();
    updateImageModeUI();
  }

  function clearAllImages() {
    imageFiles.forEach(item => URL.revokeObjectURL(item.img.src));
    imageFiles = [];
    renderImageGrid();
    updateImageModeUI();
  }

  function updateImageModeUI() {
    if (imageFiles.length > 0) {
      uploadSection.style.display = 'none';
      imageListSection.style.display = 'block';
      settingsSection.style.display = 'block';
      actionSection.style.display = 'block';
      convertBtn.disabled = false;
    } else {
      uploadSection.style.display = 'block';
      imageListSection.style.display = 'none';
      settingsSection.style.display = 'none';
      actionSection.style.display = 'none';
    }
    progressSection.style.display = 'none';
    resultSection.style.display = 'none';
  }

  async function stitchImagesToLongImage() {
    if (imageFiles.length === 0) return;

    const format = formatSelect.value;
    const quality = parseFloat(qualityInput.value);
    const gap = parseInt(gapInput.value) || 0;

    actionSection.style.display = 'none';
    progressSection.style.display = 'block';
    convertBtn.disabled = true;

    try {
      const totalImages = imageFiles.length;
      let maxWidth = 0;
      let totalHeight = 0;

      imageFiles.forEach((item, i) => {
        if (item.img.width > maxWidth) maxWidth = item.img.width;
        totalHeight += item.img.height;
        if (i < totalImages - 1) totalHeight += gap;
      });

      const canvases = [];
      for (let i = 0; i < totalImages; i++) {
        updateProgress((i / totalImages) * 0.8, `正在处理第 ${i + 1}/${totalImages} 张图片...`);
        const item = imageFiles[i];
        const canvas = document.createElement('canvas');
        canvas.width = item.img.width;
        canvas.height = item.img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(item.img, 0, 0);
        canvases.push(canvas);
        await new Promise(resolve => setTimeout(resolve, 10));
      }

      updateProgress(0.85, '正在拼接长图...');
      const finalCanvas = stitchCanvases(canvases, maxWidth, gap);

      updateProgress(0.97, '正在生成图片...');
      resultBlob = await canvasToBlob(finalCanvas, format, quality);

      const baseName = imageFiles[0].file.name.replace(/\.[^/.]+$/, '');
      const ext = getExtensionFromMime(format);
      resultFileName = `${baseName}_等${totalImages}张_长图.${ext}`;

      updateProgress(1, '拼接完成！');
      await new Promise(resolve => setTimeout(resolve, 300));
      showImageResult(finalCanvas.width, finalCanvas.height, totalImages, '张');

    } catch (error) {
      console.error('Error stitching images:', error);
      alert('拼接失败：' + error.message);
      actionSection.style.display = 'block';
      progressSection.style.display = 'none';
      convertBtn.disabled = false;
    }
  }

  // ---------- Image to PDF ----------

  async function convertImagesToPdf() {
    if (imageFiles.length === 0) return;

    const pageSize = pageSizeSelect.value;
    const orientation = pageOrientationSelect.value;
    const marginMm = parseFloat(pdfMarginInput.value) || 0;
    const imageMode = imageModeSelect.value;

    actionSection.style.display = 'none';
    progressSection.style.display = 'block';
    convertBtn.disabled = true;

    try {
      const { jsPDF } = window.jspdf;
      const totalImages = imageFiles.length;
      const isLandscape = orientation === 'landscape';

      let pdf;
      if (pageSize === 'fit') {
        const firstImg = imageFiles[0].img;
        const mmWidth = (firstImg.width / 96) * 25.4;
        const mmHeight = (firstImg.height / 96) * 25.4;
        pdf = new jsPDF({
          orientation: mmWidth > mmHeight ? 'landscape' : 'portrait',
          unit: 'mm',
          format: [mmWidth, mmHeight]
        });
      } else {
        pdf = new jsPDF({
          orientation: isLandscape ? 'landscape' : 'portrait',
          unit: 'mm',
          format: pageSize
        });
      }

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth - marginMm * 2;
      const imgHeight = pageHeight - marginMm * 2;

      for (let i = 0; i < totalImages; i++) {
        updateProgress((i / totalImages) * 0.9, `正在添加第 ${i + 1}/${totalImages} 张图片...`);
        if (i > 0) pdf.addPage();

        const item = imageFiles[i];
        const img = item.img;
        let drawX = marginMm, drawY = marginMm, drawW = imgWidth, drawH = imgHeight;

        if (imageMode === 'fit') {
          const imgRatio = img.width / img.height;
          const pageRatio = imgWidth / imgHeight;
          if (imgRatio > pageRatio) {
            drawW = imgWidth;
            drawH = imgWidth / imgRatio;
            drawY = marginMm + (imgHeight - drawH) / 2;
          } else {
            drawH = imgHeight;
            drawW = imgHeight * imgRatio;
            drawX = marginMm + (imgWidth - drawW) / 2;
          }
        } else if (imageMode === 'fill') {
          drawW = imgWidth;
          drawH = imgHeight;
        } else if (imageMode === 'actual') {
          drawW = (img.width / 96) * 25.4;
          drawH = (img.height / 96) * 25.4;
          drawX = (pageWidth - drawW) / 2;
          drawY = (pageHeight - drawH) / 2;
        }

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
        pdf.addImage(dataUrl, 'JPEG', drawX, drawY, drawW, drawH);

        await new Promise(resolve => setTimeout(resolve, 10));
      }

      updateProgress(0.95, '正在生成 PDF...');
      const pdfArrayBuffer = pdf.output('arraybuffer');
      resultBlob = new Blob([pdfArrayBuffer], { type: 'application/pdf' });

      const baseName = imageFiles[0].file.name.replace(/\.[^/.]+$/, '');
      resultFileName = `${baseName}_等${totalImages}张.pdf`;

      updateProgress(1, 'PDF 生成完成！');
      await new Promise(resolve => setTimeout(resolve, 300));
      showPdfResult(totalImages, pageSize, orientation);

    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('生成 PDF 失败：' + error.message);
      actionSection.style.display = 'block';
      progressSection.style.display = 'none';
      convertBtn.disabled = false;
    }
  }

  // ---------- PDF to Text / Word ----------

  async function convertPdfToText() {
    if (!pdfDoc) return;

    const textFormat = textFormatSelect.value;
    const layoutMode = textLayoutSelect.value;

    actionSection.style.display = 'none';
    progressSection.style.display = 'block';
    convertBtn.disabled = true;

    try {
      const totalPages = pdfDoc.numPages;
      const allPagesText = [];

      for (let i = 1; i <= totalPages; i++) {
        updateProgress((i - 1) / totalPages * 0.8, `正在提取第 ${i}/${totalPages} 页文本...`);
        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();

        let pageText = '';
        if (layoutMode === 'line') {
          pageText = extractTextByLine(textContent);
        } else if (layoutMode === 'block') {
          pageText = extractTextByBlock(textContent);
        } else {
          pageText = extractTextAuto(textContent, page);
        }

        allPagesText.push(pageText);
        await new Promise(resolve => setTimeout(resolve, 5));
      }

      resultText = allPagesText.join('\n\n--- 第 X 页分隔 ---\n\n'.replace('X', ''));
      // Replace with proper page markers
      resultText = allPagesText.map((t, i) => `=== 第 ${i + 1} 页 ===\n\n${t}`).join('\n\n\n');

      updateProgress(0.9, '正在生成文件...');

      const baseName = currentFile.name.replace(/\.pdf$/i, '');

      if (textFormat === 'txt') {
        resultBlob = new Blob([resultText], { type: 'text/plain;charset=utf-8' });
        resultFileName = `${baseName}_文本.txt`;
      } else if (textFormat === 'word') {
        // Generate simple HTML-based Word document
        const htmlContent = generateWordHtml(resultText, baseName);
        resultBlob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
        resultFileName = `${baseName}_文本.doc`;
      }

      updateProgress(1, '文本提取完成！');
      await new Promise(resolve => setTimeout(resolve, 300));
      showTextResult(totalPages);

    } catch (error) {
      console.error('Error extracting text:', error);
      alert('提取文本失败：' + error.message);
      actionSection.style.display = 'block';
      progressSection.style.display = 'none';
      convertBtn.disabled = false;
    }
  }

  function extractTextByLine(textContent) {
    const items = textContent.items;
    if (items.length === 0) return '';

    // Group by Y coordinate (line)
    const lines = [];
    let currentY = null;
    let currentLine = [];
    const tolerance = 3;

    items.forEach(item => {
      const y = item.transform[5];
      if (currentY === null || Math.abs(y - currentY) > tolerance) {
        if (currentLine.length > 0) {
          lines.push(currentLine.sort((a, b) => a.transform[4] - b.transform[4]));
        }
        currentY = y;
        currentLine = [item];
      } else {
        currentLine.push(item);
      }
    });
    if (currentLine.length > 0) {
      lines.push(currentLine.sort((a, b) => a.transform[4] - b.transform[4]));
    }

    // Sort lines from top to bottom
    lines.sort((a, b) => b[0].transform[5] - a[0].transform[5]);

    return lines.map(line => line.map(item => item.str).join(' ')).join('\n');
  }

  function extractTextByBlock(textContent) {
    // Simple paragraph detection based on vertical gaps
    const items = textContent.items;
    if (items.length === 0) return '';

    // Sort by Y then X
    const sorted = [...items].sort((a, b) => {
      const yDiff = b.transform[5] - a.transform[5];
      if (Math.abs(yDiff) > 3) return yDiff;
      return a.transform[4] - b.transform[4];
    });

    // Group into lines
    const lines = [];
    let currentLine = [];
    let currentY = null;

    sorted.forEach(item => {
      const y = item.transform[5];
      if (currentY === null || Math.abs(y - currentY) > 3) {
        if (currentLine.length > 0) lines.push(currentLine);
        currentY = y;
        currentLine = [item];
      } else {
        currentLine.push(item);
      }
    });
    if (currentLine.length > 0) lines.push(currentLine);

    // Detect paragraphs (lines with large gaps or short lines)
    let paragraphs = [];
    let currentPara = [];
    let prevLineHeight = 0;

    lines.forEach((line, idx) => {
      const lineText = line.map(i => i.str).join(' ').trim();
      if (!lineText) {
        if (currentPara.length > 0) {
          paragraphs.push(currentPara.join(' '));
          currentPara = [];
        }
        return;
      }

      if (idx > 0 && lines[idx - 1]) {
        const gap = Math.abs(lines[idx - 1][0].transform[5] - line[0].transform[5]);
        const lineHeight = line[0].height || 12;
        if (gap > lineHeight * 1.8) {
          if (currentPara.length > 0) {
            paragraphs.push(currentPara.join(' '));
            currentPara = [];
          }
        }
      }

      currentPara.push(lineText);
    });

    if (currentPara.length > 0) paragraphs.push(currentPara.join(' '));

    return paragraphs.join('\n\n');
  }

  function extractTextAuto(textContent, page) {
    // Use PDF.js built-in text rendering approach
    return extractTextByLine(textContent);
  }

  function generateWordHtml(text, title) {
    // Generate a simple HTML that Word can open
    const paragraphs = text.split('\n\n').map(p => {
      const lines = p.split('\n').join('<br>');
      return `<p style="margin: 0 0 10px 0; line-height: 1.6;">${escapeHtml(lines)}</p>`;
    }).join('');

    return `
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<!--[if gte mso 9]>
<xml>
<w:WordDocument>
<w:View>Print</w:View>
<w:Zoom>100</w:Zoom>
</w:WordDocument>
</xml>
<![endif]-->
<style>
body {
  font-family: 'SimSun', 'Microsoft YaHei', serif;
  font-size: 12pt;
  line-height: 1.6;
}
p { margin: 0 0 10px 0; }
</style>
</head>
<body>
${paragraphs}
</body>
</html>`;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function showTextResult(totalPages) {
    progressSection.style.display = 'none';
    resultSection.style.display = 'block';

    imagePreviewContainer.style.display = 'none';
    pdfPreviewContainer.style.display = 'none';
    textPreviewContainer.style.display = '';
    tablePreviewContainer.style.display = 'none';

    const charCount = resultText.replace(/\s/g, '').length;
    resultSize.innerHTML = `字符数: <strong>${charCount.toLocaleString()}</strong>`;
    resultPages.innerHTML = `共 <strong>${totalPages}</strong> 页`;
    resultFilesize.innerHTML = `文件大小: <strong>${formatFileSize(resultBlob.size)}</strong>`;

    previewText.textContent = resultText;
  }

  function copyTextToClipboard() {
    if (!resultText) return;
    navigator.clipboard.writeText(resultText).then(() => {
      copyTextBtn.classList.add('copied');
      const originalText = copyTextBtn.innerHTML;
      copyTextBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        已复制
      `;
      setTimeout(() => {
        copyTextBtn.classList.remove('copied');
        copyTextBtn.innerHTML = originalText;
      }, 2000);
    }).catch(() => {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = resultText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    });
  }

  // ---------- PDF to Table ----------

  async function convertPdfToTable() {
    if (!pdfDoc) return;

    const tableFormat = tableFormatSelect.value;
    const method = tableMethodSelect.value;

    actionSection.style.display = 'none';
    progressSection.style.display = 'block';
    convertBtn.disabled = true;

    try {
      const totalPages = pdfDoc.numPages;
      let allTables = [];

      for (let i = 1; i <= totalPages; i++) {
        updateProgress((i - 1) / totalPages * 0.8, `正在分析第 ${i}/${totalPages} 页...`);
        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const viewport = page.getViewport({ scale: 1.5 });

        // Try to extract tables
        const pageTables = extractTablesFromPage(textContent, viewport, method);
        allTables = allTables.concat(pageTables);

        await new Promise(resolve => setTimeout(resolve, 5));
      }

      updateProgress(0.85, '正在整理表格数据...');

      resultTableData = allTables;

      if (allTables.length === 0) {
        throw new Error('未能识别到表格结构，请尝试调整识别方式，或确认 PDF 中包含文本型表格');
      }

      updateProgress(0.95, '正在生成文件...');

      const baseName = currentFile.name.replace(/\.pdf$/i, '');

      if (tableFormat === 'csv') {
        let csvContent = '';
        allTables.forEach((table, idx) => {
          if (allTables.length > 1) {
            csvContent += `表 ${idx + 1}\n`;
          }
          table.forEach(row => {
            csvContent += row.map(cell => {
              const s = String(cell || '');
              if (s.includes(',') || s.includes('"') || s.includes('\n')) {
                return '"' + s.replace(/"/g, '""') + '"';
              }
              return s;
            }).join(',') + '\n';
          });
          csvContent += '\n';
        });
        resultBlob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' });
        resultFileName = `${baseName}_表格.csv`;

      } else if (tableFormat === 'excel') {
        // Use SheetJS (XLSX)
        const wb = XLSX.utils.book_new();
        allTables.forEach((table, idx) => {
          const ws = XLSX.utils.aoa_to_sheet(table);
          const sheetName = `表${idx + 1}`;
          XLSX.utils.book_append_sheet(wb, ws, sheetName);
        });
        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        resultBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        resultFileName = `${baseName}_表格.xlsx`;

      } else if (tableFormat === 'html') {
        let htmlContent = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>表格</title>
<style>
table { border-collapse: collapse; margin: 20px 0; }
th, td { border: 1px solid #ccc; padding: 8px 12px; text-align: left; }
th { background: #f5f5f5; font-weight: 600; }
h2 { color: #333; margin-top: 30px; }
</style></head><body>`;
        allTables.forEach((table, idx) => {
          if (allTables.length > 1) htmlContent += `<h2>表 ${idx + 1}</h2>`;
          htmlContent += '<table>';
          table.forEach((row, rowIdx) => {
            const tag = rowIdx === 0 ? 'th' : 'td';
            htmlContent += '<tr>' + row.map(cell => `<${tag}>${escapeHtml(String(cell || ''))}</${tag}>`).join('') + '</tr>';
          });
          htmlContent += '</table>';
        });
        htmlContent += '</body></html>';
        resultBlob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        resultFileName = `${baseName}_表格.html`;
      }

      updateProgress(1, '表格提取完成！');
      await new Promise(resolve => setTimeout(resolve, 300));
      showTableResult(totalPages, allTables.length);

    } catch (error) {
      console.error('Error extracting table:', error);
      alert('提取表格失败：' + error.message);
      actionSection.style.display = 'block';
      progressSection.style.display = 'none';
      convertBtn.disabled = false;
    }
  }

  function extractTablesFromPage(textContent, viewport, method) {
    const items = textContent.items;
    if (items.length === 0) return [];

    // Convert to text items with coordinates
    const textItems = items.map(item => ({
      text: item.str,
      x: item.transform[4],
      y: item.transform[5],
      width: item.width || 0,
      height: item.height || 10,
      right: item.transform[4] + (item.width || 0),
      centerX: item.transform[4] + (item.width || 0) / 2
    }));

    if (textItems.length < 4) return [];

    // Step 1: Group into rows
    const rows = groupIntoRows(textItems);
    if (rows.length < 2) return [];

    // Step 2: For each row, merge adjacent text fragments into cells
    const rowCells = rows.map(row => mergeRowFragments(row));

    // Step 3: Find the number of columns
    // Use the MAX cell count found in any row (most complete row has all columns)
    // Also track frequency for validation
    const countFreq = {};
    let maxCellCount = 0;
    rowCells.forEach((cells) => {
      if (cells.length >= 2) {
        countFreq[cells.length] = (countFreq[cells.length] || 0) + 1;
        if (cells.length > maxCellCount) {
          maxCellCount = cells.length;
        }
      }
    });

    if (maxCellCount < 2) return [];

    // Step 4: Collect all cell left X values (from merged cells across all rows)
    const allCellLeftX = [];
    rowCells.forEach(cells => {
      cells.forEach(cell => {
        if (cell.text && cell.text.trim()) {
          allCellLeftX.push(cell.x);
        }
      });
    });

    if (allCellLeftX.length < 4) return [];

    // Step 5: Find column left boundaries
    // Use maxCellCount as expected column count (the most complete row defines the columns)
    const columnLefts = findColumnStarts(allCellLeftX, maxCellCount);

    if (columnLefts.length < 2) return [];

    const numCols = columnLefts.length;

    // Step 6: Calculate column ranges
    const colRanges = [];
    for (let i = 0; i < numCols; i++) {
      const left = columnLefts[i];
      const right = i < numCols - 1 ? columnLefts[i + 1] : Infinity;
      colRanges.push({ left, right });
    }

    // Step 7: Build table by assigning each original text item to a column
    const table = [];

    rows.forEach((row) => {
      const tableRow = new Array(numCols).fill('');
      const sortedRow = [...row].sort((a, b) => a.x - b.x);

      sortedRow.forEach(item => {
        if (!item.text || !item.text.trim()) return;

        // Find which column this item belongs to based on its left X position
        let colIdx = -1;
        for (let c = numCols - 1; c >= 0; c--) {
          if (item.x >= colRanges[c].left - 2) {
            colIdx = c;
            break;
          }
        }

        if (colIdx >= 0 && colIdx < numCols) {
          if (tableRow[colIdx]) {
            tableRow[colIdx] += item.text;
          } else {
            tableRow[colIdx] = item.text;
          }
        }
      });

      // Only add row if it has content
      if (tableRow.some(c => c.trim())) {
        table.push(tableRow.map(c => c.trim()));
      }
    });

    if (table.length < 2) return [];

    // Step 8: Clean up - remove completely empty columns
    const nonEmptyCols = [];
    for (let col = 0; col < numCols; col++) {
      if (table.some(row => row[col] && row[col].trim())) {
        nonEmptyCols.push(col);
      }
    }

    if (nonEmptyCols.length < 2) return [];

    const cleanedTable = table.map(row =>
      nonEmptyCols.map(col => row[col])
    );

    // Step 9: Validate
    let validRowCount = 0;
    cleanedTable.forEach(row => {
      const nonEmpty = row.filter(c => c && c.trim()).length;
      if (nonEmpty >= 2) validRowCount++;
    });

    if (validRowCount < 2) return [];

    return [cleanedTable];
  }

  function mergeRowFragments(rowItems) {
    const sorted = [...rowItems].sort((a, b) => a.x - b.x);

    if (sorted.length <= 1) {
      return sorted.map(i => ({ ...i }));
    }

    // Calculate average character width from all items in this row
    let totalChars = 0;
    let totalWidth = 0;
    sorted.forEach(item => {
      if (item.text && item.width > 0) {
        const len = item.text.replace(/\s/g, '').length;
        if (len > 0) {
          totalChars += len;
          totalWidth += item.width;
        }
      }
    });
    const avgCharWidth = totalChars > 0 ? totalWidth / totalChars : 10;

    // Threshold: gap smaller than 3 characters = same cell
    // (Chinese text may have small gaps between characters due to PDF encoding)
    const sameCellThreshold = avgCharWidth * 3;

    const merged = [];
    let current = { ...sorted[0] };

    for (let i = 1; i < sorted.length; i++) {
      const next = sorted[i];
      const gap = next.x - current.right;

      if (gap <= sameCellThreshold) {
        // Same cell - merge
        const newWidth = next.right - current.x;
        current = {
          text: current.text + next.text,
          x: current.x,
          y: (current.y + next.y) / 2,
          width: newWidth,
          height: Math.max(current.height, next.height),
          right: next.right,
          centerX: current.x + newWidth / 2
        };
      } else {
        // New cell
        merged.push(current);
        current = { ...next };
      }
    }
    merged.push(current);

    return merged;
  }

  function findColumnStarts(allLeftX, expectedCount = 0) {
    if (allLeftX.length === 0) return [];

    // Sort all left X positions
    const sorted = [...allLeftX].sort((a, b) => a - b);

    // Calculate the gaps between consecutive unique X values
    const uniqueX = [...new Set(sorted.map(x => Math.round(x * 10) / 10))];
    uniqueX.sort((a, b) => a - b);

    if (uniqueX.length <= 1) return uniqueX;

    // Find gaps between unique X positions
    const gaps = [];
    for (let i = 1; i < uniqueX.length; i++) {
      gaps.push({
        value: uniqueX[i] - uniqueX[i - 1],
        leftX: uniqueX[i - 1],
        rightX: uniqueX[i]
      });
    }

    const sortedGaps = [...gaps].sort((a, b) => b.value - a.value); // descending

    // Strategy: find the N-1 largest gaps that separate the columns
    // If we have an expected count, use that; otherwise estimate
    let numCols = expectedCount;
    if (numCols <= 0) {
      // Estimate: find where gap size drops significantly
      // Use the top gaps that are at least 2x the median gap
      const medianGap = gaps[Math.floor(gaps.length / 2)].value;
      const bigGaps = sortedGaps.filter(g => g.value >= medianGap * 2);
      numCols = bigGaps.length + 1;
      if (numCols < 2) numCols = 2;
    }

    // Take the top (numCols - 1) gaps as column separators
    const numSeparators = Math.min(numCols - 1, sortedGaps.length);
    const colSeparators = sortedGaps.slice(0, numSeparators);

    // Sort separators by position
    colSeparators.sort((a, b) => a.leftX - b.leftX);

    // Calculate column boundaries (midpoint of each separator gap)
    const columnBoundaries = colSeparators.map(g => (g.leftX + g.rightX) / 2);

    // Now assign each unique X to a column, then find min X per column
    const colMinX = new Array(numCols).fill(Infinity);

    uniqueX.forEach(x => {
      let colIdx = 0;
      for (let i = 0; i < columnBoundaries.length; i++) {
        if (x >= columnBoundaries[i]) {
          colIdx = i + 1;
        } else {
          break;
        }
      }
      if (x < colMinX[colIdx]) {
        colMinX[colIdx] = x;
      }
    });

    // Filter out columns with no data
    const result = colMinX.filter(x => x !== Infinity);

    return result;
  }

  function analyzeRowCells(rowItems) {
    const sorted = [...rowItems].sort((a, b) => a.x - b.x);

    if (sorted.length <= 1) {
      return {
        cellCount: sorted.length,
        colBoundaries: [],
        cells: sorted
      };
    }

    // Calculate average character width from all items in this row
    let totalChars = 0;
    let totalWidth = 0;
    sorted.forEach(item => {
      if (item.text && item.width > 0) {
        const len = item.text.replace(/\s/g, '').length;
        if (len > 0) {
          totalChars += len;
          totalWidth += item.width;
        }
      }
    });
    const avgCharWidth = totalChars > 0 ? totalWidth / totalChars : 10;

    // Threshold: gap larger than 2.5 characters is a column separator
    const colSepThreshold = avgCharWidth * 2.5;

    // Calculate gaps between consecutive items
    const gaps = [];
    for (let i = 0; i < sorted.length - 1; i++) {
      const gap = sorted[i + 1].x - sorted[i].right;
      gaps.push({
        index: i,
        gap: gap,
        isColSep: gap >= colSepThreshold
      });
    }

    // Collect column separating gaps
    const colSepGaps = gaps.filter(g => g.isColSep);

    // If no column separators, all items are one cell
    if (colSepGaps.length === 0) {
      return {
        cellCount: 1,
        colBoundaries: [],
        cells: [mergeItems(sorted)]
      };
    }

    // Calculate column boundary midpoints
    const colBoundaries = colSepGaps.map(g => {
      const leftItem = sorted[g.index];
      const rightItem = sorted[g.index + 1];
      return (leftItem.right + rightItem.x) / 2;
    });

    // Group items into cells based on column separators
    const cells = [];
    let currentCellItems = [sorted[0]];
    let sepIdx = 0;

    for (let i = 1; i < sorted.length; i++) {
      if (sepIdx < colSepGaps.length && i - 1 === colSepGaps[sepIdx].index) {
        // End of current cell
        cells.push(mergeItems(currentCellItems));
        currentCellItems = [sorted[i]];
        sepIdx++;
      } else {
        currentCellItems.push(sorted[i]);
      }
    }
    cells.push(mergeItems(currentCellItems));

    return {
      cellCount: cells.length,
      colBoundaries: colBoundaries,
      cells: cells
    };
  }

  function mergeItems(items) {
    if (items.length === 0) return null;
    if (items.length === 1) return { ...items[0] };

    const sorted = [...items].sort((a, b) => a.x - b.x);
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const newWidth = last.right - first.x;

    return {
      text: sorted.map(i => i.text).join(''),
      x: first.x,
      y: (first.y + last.y) / 2,
      width: newWidth,
      height: Math.max(...sorted.map(i => i.height)),
      right: last.right,
      centerX: first.x + newWidth / 2
    };
  }

  function findColumnIndex(centerX, colBoundaries) {
    // colBoundaries is an array of N-1 midpoints for N columns
    for (let i = 0; i < colBoundaries.length; i++) {
      if (centerX < colBoundaries[i]) {
        return i;
      }
    }
    return colBoundaries.length;
  }

  function groupIntoRows(textItems) {
    // Sort by Y descending (top to bottom in PDF coordinates)
    const sortedByY = [...textItems].sort((a, b) => b.y - a.y);

    const rows = [];
    let currentRow = [];
    let currentY = null;

    // Calculate typical line height from the data
    const yValues = [...new Set(sortedByY.map(i => Math.round(i.y)))];
    yValues.sort((a, b) => b - a);
    let typicalLineHeight = 12;
    if (yValues.length > 1) {
      const gaps = [];
      for (let i = 1; i < Math.min(yValues.length, 20); i++) {
        gaps.push(Math.abs(yValues[i - 1] - yValues[i]));
      }
      if (gaps.length > 0) {
        typicalLineHeight = gaps.sort((a, b) => a - b)[Math.floor(gaps.length / 2)];
      }
    }

    // Use 50% of line height as tolerance for row grouping
    // (generous tolerance to handle slight Y variations in the same row)
    const tolerance = typicalLineHeight * 0.5;

    sortedByY.forEach(item => {
      if (currentY === null || Math.abs(item.y - currentY) > tolerance) {
        if (currentRow.length > 0) {
          rows.push(currentRow.sort((a, b) => a.x - b.x));
        }
        currentY = item.y;
        currentRow = [item];
      } else {
        currentRow.push(item);
      }
    });

    if (currentRow.length > 0) {
      rows.push(currentRow.sort((a, b) => a.x - b.x));
    }

    return rows;
  }

  function showTableResult(totalPages, tableCount) {
    progressSection.style.display = 'none';
    resultSection.style.display = 'block';

    imagePreviewContainer.style.display = 'none';
    pdfPreviewContainer.style.display = 'none';
    textPreviewContainer.style.display = 'none';
    tablePreviewContainer.style.display = '';

    // Show first table in preview
    const firstTable = resultTableData[0] || [];
    const totalRows = resultTableData.reduce((sum, t) => sum + t.length, 0);
    const maxCols = Math.max(...resultTableData.map(t => t[0]?.length || 0), 0);

    resultSize.innerHTML = `表格数: <strong>${tableCount}</strong>`;
    resultPages.innerHTML = `共 <strong>${totalRows}</strong> 行`;
    resultFilesize.innerHTML = `文件大小: <strong>${formatFileSize(resultBlob.size)}</strong>`;
    tableStats.textContent = `${totalRows} 行 × ${maxCols} 列`;

    // Render first table for preview (limit rows)
    previewTable.innerHTML = '';
    const previewRows = firstTable.slice(0, 50); // Limit preview

    if (previewRows.length > 0) {
      const thead = document.createElement('thead');
      const headerRow = document.createElement('tr');
      previewRows[0].forEach((cell, idx) => {
        const th = document.createElement('th');
        th.textContent = cell || `列 ${idx + 1}`;
        headerRow.appendChild(th);
      });
      thead.appendChild(headerRow);
      previewTable.appendChild(thead);

      const tbody = document.createElement('tbody');
      previewRows.slice(1).forEach(row => {
        const tr = document.createElement('tr');
        row.forEach(cell => {
          const td = document.createElement('td');
          td.textContent = cell;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      previewTable.appendChild(tbody);
    }

    if (firstTable.length > 50) {
      const moreRow = document.createElement('tfoot');
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = firstTable[0]?.length || 1;
      td.style.textAlign = 'center';
      td.style.color = 'var(--muted)';
      td.textContent = `... 还有 ${firstTable.length - 50} 行，请下载后查看完整内容`;
      tr.appendChild(td);
      moreRow.appendChild(tr);
      previewTable.appendChild(moreRow);
    }
  }

  // ---------- Pages Mode (Page-by-Page Export) ----------

  function showPagesResult(totalPages) {
    progressSection.style.display = 'none';
    resultSection.style.display = 'block';

    imagePreviewContainer.style.display = 'none';
    pdfPreviewContainer.style.display = 'none';
    textPreviewContainer.style.display = 'none';
    tablePreviewContainer.style.display = 'none';
    pagesPreviewContainer.style.display = '';

    let totalSize = 0;
    pageImages.forEach(p => totalSize += p.blob.size);

    resultSize.innerHTML = `总页数: <strong>${totalPages}</strong>`;
    resultPages.innerHTML = `已选 <strong>${selectedPageIndices.size}</strong> 张`;
    resultFilesize.innerHTML = `总大小: <strong>${formatFileSize(totalSize)}</strong>`;

    renderPagesGrid();
    updateSelectAllBtn();
  }

  function renderPagesGrid() {
    pagesGrid.innerHTML = '';

    pageImages.forEach((page, index) => {
      const div = document.createElement('div');
      div.className = 'page-item' + (selectedPageIndices.has(index) ? ' selected' : '');
      div.dataset.index = index;

      const checkbox = document.createElement('label');
      checkbox.className = 'page-checkbox';
      checkbox.innerHTML = `
        <input type="checkbox" ${selectedPageIndices.has(index) ? 'checked' : ''}>
        <span class="checkmark"></span>
      `;
      const checkboxInput = checkbox.querySelector('input[type="checkbox"]');
      checkboxInput.addEventListener('change', (e) => {
        e.stopPropagation();
        if (checkboxInput.checked) {
          selectedPageIndices.add(index);
        } else {
          selectedPageIndices.delete(index);
        }
        updatePagesSelectionUI();
      });
      checkbox.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      const img = document.createElement('img');
      img.src = page.dataUrl;
      img.alt = `第 ${page.pageNum} 页`;
      img.className = 'page-item-img';
      img.addEventListener('click', () => openImageModal(index));

      const pageLabel = document.createElement('span');
      pageLabel.className = 'page-item-label';
      pageLabel.textContent = `第 ${page.pageNum} 页`;

      const sizeLabel = document.createElement('span');
      sizeLabel.className = 'page-item-size';
      sizeLabel.textContent = formatFileSize(page.blob.size);

      div.appendChild(checkbox);
      div.appendChild(img);
      div.appendChild(pageLabel);
      div.appendChild(sizeLabel);

      pagesGrid.appendChild(div);
    });
  }

  function togglePageSelection(index) {
    if (selectedPageIndices.has(index)) {
      selectedPageIndices.delete(index);
    } else {
      selectedPageIndices.add(index);
    }
    updatePagesSelectionUI();
  }

  function updatePagesSelectionUI() {
    // Update page items
    const items = pagesGrid.querySelectorAll('.page-item');
    items.forEach((item, idx) => {
      const index = parseInt(item.dataset.index);
      item.classList.toggle('selected', selectedPageIndices.has(index));
      const checkbox = item.querySelector('input[type="checkbox"]');
      if (checkbox) checkbox.checked = selectedPageIndices.has(index);
    });

    // Update result info
    let totalSize = 0;
    selectedPageIndices.forEach(i => {
      if (pageImages[i]) totalSize += pageImages[i].blob.size;
    });
    resultPages.innerHTML = `已选 <strong>${selectedPageIndices.size}</strong> 张`;
    resultFilesize.innerHTML = `总大小: <strong>${formatFileSize(totalSize)}</strong>`;

    updateSelectAllBtn();
  }

  function toggleSelectAll() {
    if (selectedPageIndices.size === pageImages.length) {
      selectedPageIndices.clear();
    } else {
      pageImages.forEach((_, i) => selectedPageIndices.add(i));
    }
    updatePagesSelectionUI();
  }

  function updateSelectAllBtn() {
    const allSelected = selectedPageIndices.size === pageImages.length && pageImages.length > 0;
    selectAllBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      ${allSelected ? '取消全选' : '全选'}
    `;
    downloadSelectedBtn.disabled = selectedPageIndices.size === 0;
    if (selectedPageIndices.size > 0) {
      downloadSelectedBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        下载选中 (${selectedPageIndices.size})
      `;
    } else {
      downloadSelectedBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        下载选中
      `;
    }
  }

  async function downloadSelectedPages() {
    if (selectedPageIndices.size === 0) return;

    const format = formatSelect.value;
    const ext = getExtensionFromMime(format);
    const baseName = currentFile ? currentFile.name.replace(/\.pdf$/i, '') : 'page';

    const indices = Array.from(selectedPageIndices).sort((a, b) => a - b);

    if (indices.length === 1) {
      // Single image - direct download
      const idx = indices[0];
      const page = pageImages[idx];
      const url = URL.createObjectURL(page.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseName}_第${page.pageNum}页.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      // Multiple images - package into ZIP
      downloadSelectedBtn.disabled = true;
      const originalText = downloadSelectedBtn.innerHTML;

      try {
        if (typeof JSZip === 'undefined') {
          throw new Error('ZIP 库未加载，请刷新页面后重试');
        }

        const zip = new JSZip();
        const folder = zip.folder(`${baseName}_页面图片`);

        for (let i = 0; i < indices.length; i++) {
          const idx = indices[i];
          const page = pageImages[idx];
          const fileName = `${baseName}_第${page.pageNum}页.${ext}`;
          folder.file(fileName, page.blob);

          downloadSelectedBtn.innerHTML = `正在打包 ${i + 1}/${indices.length}...`;
          await new Promise(resolve => setTimeout(resolve, 10));
        }

        downloadSelectedBtn.innerHTML = '正在生成 ZIP...';
        const zipBlob = await zip.generateAsync({
          type: 'blob',
          compression: 'STORE' // Images are already compressed
        }, (metadata) => {
          const percent = Math.round(metadata.percent);
          downloadSelectedBtn.innerHTML = `正在生成 ZIP... ${percent}%`;
        });

        // Download the ZIP
        const zipUrl = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = zipUrl;
        a.download = `${baseName}_${indices.length}张图片.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(zipUrl);

        downloadSelectedBtn.innerHTML = '✅ 下载完成';
        setTimeout(() => {
          downloadSelectedBtn.innerHTML = originalText;
          downloadSelectedBtn.disabled = false;
        }, 1500);

      } catch (error) {
        console.error('Error creating ZIP:', error);
        alert('打包下载失败：' + error.message);
        downloadSelectedBtn.innerHTML = originalText;
        downloadSelectedBtn.disabled = false;
      }
    }
  }

  // ---------- Image Modal (Lightbox) ----------

  function openImageModal(index) {
    if (index < 0 || index >= pageImages.length) return;
    currentModalPageIndex = index;
    const page = pageImages[index];

    modalImage.src = page.dataUrl;
    modalPageInfo.textContent = `第 ${page.pageNum} 页 / 共 ${pageImages.length} 页`;
    modalSizeInfo.textContent = `尺寸: ${Math.round(page.width)} x ${Math.round(page.height)} · ${formatFileSize(page.blob.size)}`;

    imageModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    updateModalNavButtons();
  }

  function closeImageModal() {
    imageModal.style.display = 'none';
    document.body.style.overflow = '';
  }

  function showPrevModalPage() {
    if (currentModalPageIndex > 0) {
      openImageModal(currentModalPageIndex - 1);
    }
  }

  function showNextModalPage() {
    if (currentModalPageIndex < pageImages.length - 1) {
      openImageModal(currentModalPageIndex + 1);
    }
  }

  function updateModalNavButtons() {
    modalPrevBtn.style.visibility = currentModalPageIndex > 0 ? 'visible' : 'hidden';
    modalNextBtn.style.visibility = currentModalPageIndex < pageImages.length - 1 ? 'visible' : 'hidden';
  }

  function handleModalKeydown(e) {
    if (imageModal.style.display === 'none') return;

    if (e.key === 'Escape') {
      closeImageModal();
    } else if (e.key === 'ArrowLeft') {
      showPrevModalPage();
    } else if (e.key === 'ArrowRight') {
      showNextModalPage();
    } else if (e.key === 's' || e.key === 'S') {
      downloadCurrentModalPage();
    }
  }

  function downloadCurrentModalPage() {
    if (currentModalPageIndex < 0 || currentModalPageIndex >= pageImages.length) return;

    const page = pageImages[currentModalPageIndex];
    const format = formatSelect.value;
    const ext = getExtensionFromMime(format);
    const baseName = currentFile ? currentFile.name.replace(/\.pdf$/i, '') : 'page';

    const url = URL.createObjectURL(page.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${baseName}_第${page.pageNum}页.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Visual feedback
    const originalText = modalDownloadBtn.innerHTML;
    modalDownloadBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
      已下载
    `;
    modalDownloadBtn.classList.add('downloaded');
    setTimeout(() => {
      modalDownloadBtn.innerHTML = originalText;
      modalDownloadBtn.classList.remove('downloaded');
    }, 1500);
  }

  // ---------- Common Utility Functions ----------

  function stitchCanvases(canvases, maxWidth, gap) {
    let totalHeight = 0;
    canvases.forEach((canvas, i) => {
      totalHeight += canvas.height;
      if (i < canvases.length - 1) totalHeight += gap;
    });

    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = maxWidth;
    finalCanvas.height = totalHeight;
    const finalContext = finalCanvas.getContext('2d');

    finalContext.fillStyle = '#ffffff';
    finalContext.fillRect(0, 0, maxWidth, totalHeight);

    let yOffset = 0;
    for (let i = 0; i < canvases.length; i++) {
      const canvas = canvases[i];
      const x = (maxWidth - canvas.width) / 2;
      finalContext.drawImage(canvas, x, yOffset);
      yOffset += canvas.height + gap;
    }

    return finalCanvas;
  }

  function canvasToBlob(canvas, mimeType, quality) {
    const qualityValue = mimeType === 'image/png' ? undefined : quality;
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject(new Error('Failed to create blob')),
        mimeType,
        qualityValue
      );
    });
  }

  function getExtensionFromMime(mime) {
    if (mime === 'image/png') return 'png';
    if (mime === 'image/jpeg') return 'jpg';
    if (mime === 'image/webp') return 'webp';
    return 'png';
  }

  function handleConvert() {
    switch (currentMode) {
      case 'pdf-to-image':
        convertPdfToLongImage();
        break;
      case 'image-stitch':
        stitchImagesToLongImage();
        break;
      case 'image-to-pdf':
        convertImagesToPdf();
        break;
      case 'pdf-to-text':
        convertPdfToText();
        break;
      case 'pdf-to-table':
        convertPdfToTable();
        break;
    }
  }

  function updateProgress(percent, detail) {
    const pct = Math.round(percent * 100);
    progressBar.style.width = pct + '%';
    progressPercent.textContent = pct + '%';
    progressDetail.textContent = detail;
  }

  function showImageResult(width, height, count, unit) {
    progressSection.style.display = 'none';
    resultSection.style.display = 'block';

    imagePreviewContainer.style.display = '';
    pdfPreviewContainer.style.display = 'none';
    textPreviewContainer.style.display = 'none';
    tablePreviewContainer.style.display = 'none';

    resultSize.innerHTML = `尺寸: <strong>${Math.round(width)} x ${Math.round(height)}</strong>`;
    resultPages.innerHTML = `共 <strong>${count}</strong> ${unit}`;
    resultFilesize.innerHTML = `文件大小: <strong>${formatFileSize(resultBlob.size)}</strong>`;

    const url = URL.createObjectURL(resultBlob);
    previewImage.src = url;
  }

  function showPdfResult(count, pageSize, orientation) {
    progressSection.style.display = 'none';
    resultSection.style.display = 'block';

    imagePreviewContainer.style.display = 'none';
    pdfPreviewContainer.style.display = '';
    textPreviewContainer.style.display = 'none';
    tablePreviewContainer.style.display = 'none';

    const sizeText = {
      a4: 'A4', a3: 'A3', letter: 'Letter', legal: 'Legal', fit: '适应图片'
    }[pageSize] || pageSize;
    const orientText = orientation === 'landscape' ? '横向' : '纵向';

    resultSize.innerHTML = `页面: <strong>${sizeText} ${orientText}</strong>`;
    resultPages.innerHTML = `共 <strong>${count}</strong> 页`;
    resultFilesize.innerHTML = `文件大小: <strong>${formatFileSize(resultBlob.size)}</strong>`;

    const url = URL.createObjectURL(resultBlob);
    previewPdf.src = url;
  }

  function downloadResult() {
    // If in pages mode, download all pages
    if (currentMode === 'pdf-to-image' && outputModeSelect.value === 'pages' && pageImages.length > 0) {
      // Select all then download
      pageImages.forEach((_, i) => selectedPageIndices.add(i));
      updatePagesSelectionUI();
      downloadSelectedPages();
      return;
    }

    if (!resultBlob) return;

    const url = URL.createObjectURL(resultBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = resultFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function resetApp() {
    currentFile = null;
    pdfDoc = null;
    resultBlob = null;
    resultFileName = '';
    resultText = '';
    resultTableData = [];
    pageImages = [];
    selectedPageIndices = new Set();
    currentModalPageIndex = 0;
    fileInput.value = '';

    if (imageFiles.length > 0) {
      imageFiles.forEach(item => URL.revokeObjectURL(item.img.src));
      imageFiles = [];
      renderImageGrid();
    }

    progressBar.style.width = '0%';
    progressPercent.textContent = '0%';
    progressDetail.textContent = '正在加载...';

    if (previewImage.src) {
      URL.revokeObjectURL(previewImage.src);
      previewImage.src = '';
    }
    if (previewPdf.src) {
      previewPdf.src = '';
    }
    previewText.textContent = '';
    previewTable.innerHTML = '';
    pagesGrid.innerHTML = '';

    // Close modal if open
    if (imageModal.style.display !== 'none') {
      closeImageModal();
    }

    uploadSection.style.display = 'block';
    fileInfoSection.style.display = 'none';
    imageListSection.style.display = 'none';
    settingsSection.style.display = 'none';
    actionSection.style.display = 'none';
    progressSection.style.display = 'none';
    resultSection.style.display = 'none';
    pagesPreviewContainer.style.display = 'none';

    convertBtn.disabled = true;
    updateModeUI();
  }

  function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  init();
})();
