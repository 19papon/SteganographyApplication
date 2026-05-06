const BASE_URL = 'http://localhost:8080/api';

document.addEventListener('DOMContentLoaded', () => {
    setupTabs();
    setupFileInputs();
    setupForms();
});

function setupTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Add active class to current
            btn.classList.add('active');
            const target = btn.getAttribute('data-tab');
            document.getElementById(target).classList.add('active');
        });
    });
}

function setupFileInputs() {
    const fileInputs = document.querySelectorAll('.file-input');

    fileInputs.forEach(input => {
        const dropArea = input.closest('.file-drop-area');
        const msg = dropArea.querySelector('.file-msg');
        const previewId = input.id.replace('Image', 'Preview');
        const previewImg = document.getElementById(previewId);

        // Drag events
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, preventDefaults, false);
        });

        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }

        ['dragenter', 'dragover'].forEach(eventName => {
            dropArea.addEventListener(eventName, () => dropArea.classList.add('dragover'), false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropArea.addEventListener(eventName, () => dropArea.classList.remove('dragover'), false);
        });

        dropArea.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            input.files = files;
            updatePreview(files[0]);
        });

        input.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                updatePreview(this.files[0]);
            }
        });

        function updatePreview(file) {
            msg.textContent = file.name;
            const reader = new FileReader();
            reader.onload = function(e) {
                previewImg.src = e.target.result;
                previewImg.style.display = 'block';
            }
            reader.readAsDataURL(file);
        }
    });
}

function setupForms() {
    const encodeForm = document.getElementById('encodeForm');
    const decodeForm = document.getElementById('decodeForm');

    encodeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fileInput = document.getElementById('encodeImage');
        const messageInput = document.getElementById('secretMessage');
        const btn = document.getElementById('encodeBtn');
        
        if (!fileInput.files[0] || !messageInput.value) return;

        setLoading(btn, true);

        const formData = new FormData();
        formData.append('file', fileInput.files[0]);
        formData.append('message', messageInput.value);

        try {
            const response = await fetch(`${BASE_URL}/encode`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error('Encoding failed');

            // Download the image
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = 'encoded_image.png';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            
            alert('Image encoded and downloaded successfully!');
            encodeForm.reset();
            document.getElementById('encodePreview').style.display = 'none';
            document.querySelector('#encode .file-msg').textContent = 'Drag & Drop or Click to browse';
            
        } catch (error) {
            console.error('Error:', error);
            alert('Error encoding image. Is the backend running?');
        } finally {
            setLoading(btn, false);
        }
    });

    decodeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fileInput = document.getElementById('decodeImage');
        const btn = document.getElementById('decodeBtn');
        const resultBox = document.getElementById('resultBox');
        const decodedText = document.getElementById('decodedText');
        
        if (!fileInput.files[0]) return;

        setLoading(btn, true);
        resultBox.style.display = 'none';

        const formData = new FormData();
        formData.append('file', fileInput.files[0]);

        try {
            const response = await fetch(`${BASE_URL}/decode`, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error('Decoding failed');

            const text = await response.text();
            
            decodedText.textContent = text || 'No hidden message found!';
            resultBox.style.display = 'block';
            
        } catch (error) {
            console.error('Error:', error);
            alert('Error decoding image. Is the backend running?');
        } finally {
            setLoading(btn, false);
        }
    });
}

function setLoading(btn, isLoading) {
    const text = btn.querySelector('.btn-text');
    const loader = btn.querySelector('.loader');
    
    if (isLoading) {
        btn.disabled = true;
        text.style.display = 'none';
        loader.style.display = 'block';
    } else {
        btn.disabled = false;
        text.style.display = 'block';
        loader.style.display = 'none';
    }
}
