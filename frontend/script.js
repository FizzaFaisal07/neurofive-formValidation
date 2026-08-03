document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    
    const fields = {
        fullName: document.getElementById('fullName'),
        email: document.getElementById('email'),
        password: document.getElementById('password'),
        dob: document.getElementById('dob'),
        country: document.getElementById('country'),
        bio: document.getElementById('bio'),
        profileImage: document.getElementById('profileImage')
    };

    const errorElements = {
        fullName: document.getElementById('fullNameError'),
        email: document.getElementById('emailError'),
        password: document.getElementById('passwordError'),
        dob: document.getElementById('dobError'),
        country: document.getElementById('countryError'),
        bio: document.getElementById('bioError'),
        profileImage: document.getElementById('profileImageError')
    };

    // ===== DATE OF BIRTH =====
    function setMaxDate() {
        const today = new Date();
        const eighteenYearsAgo = new Date(
            today.getFullYear() - 18,
            today.getMonth(),
            today.getDate()
        );
        const maxDate = eighteenYearsAgo.toISOString().split('T')[0];
        fields.dob.setAttribute('max', maxDate);
        fields.dob.setAttribute('min', '1900-01-01');
        
        const helperText = document.getElementById('dobHelper');
        if (helperText) {
            const formattedDate = new Date(maxDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            helperText.textContent = `You must be at least 18 years old (born on or before ${formattedDate})`;
        }
    }
    setMaxDate();

    // Calendar toggle - opens date picker
    const calendarToggle = document.querySelector('.calendar-toggle');
    if (calendarToggle) {
        calendarToggle.addEventListener('click', function(e) {
            e.preventDefault();
            if (fields.dob.showPicker) {
                fields.dob.showPicker();
            }
        });
    }

    // ===== COUNTRY COMBOBOX =====
    const countryInput = document.getElementById('countryInput');
    const countryHidden = document.getElementById('country');
    const countryDropdown = document.getElementById('countryDropdown');
    const countryOptions = document.getElementById('countryOptions');
    const countrySearch = document.getElementById('countrySearch');
    const comboboxToggle = document.querySelector('.combobox-toggle');
    
    let selectedCountry = '';
    let allCountries = [];

    function initializeCountries() {
        const items = countryOptions.querySelectorAll('li');
        allCountries = Array.from(items).map(li => ({
            value: li.dataset.value,
            text: li.textContent.trim()
        }));
        // Store original text
        items.forEach(li => {
            li.dataset.originalText = li.textContent;
        });
    }
    initializeCountries();

    function toggleDropdown(open) {
        if (open === undefined) {
            countryDropdown.classList.toggle('open');
        } else if (open) {
            countryDropdown.classList.add('open');
        } else {
            countryDropdown.classList.remove('open');
        }
        comboboxToggle.classList.toggle('open', countryDropdown.classList.contains('open'));
        
        if (countryDropdown.classList.contains('open')) {
            setTimeout(() => countrySearch.focus(), 100);
            filterCountries(countrySearch.value);
        }
    }

    comboboxToggle.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleDropdown();
    });

    countryInput.addEventListener('click', function() {
        toggleDropdown(true);
    });

    countryInput.addEventListener('input', function() {
        const value = this.value;
        countryHidden.value = '';
        selectedCountry = '';
        filterCountries(value);
        toggleDropdown(true);
        validateField('country');
    });

    function filterCountries(searchTerm) {
        const term = searchTerm.toLowerCase().trim();
        const items = countryOptions.querySelectorAll('li:not(.no-results)');
        let hasResults = false;

        items.forEach(li => {
            const text = li.dataset.originalText || li.textContent;
            const value = li.dataset.value.toLowerCase();
            const textLower = text.toLowerCase();
            
            if (!term || textLower.includes(term) || value.includes(term)) {
                li.style.display = '';
                hasResults = true;
                if (term && textLower.includes(term)) {
                    const index = textLower.indexOf(term);
                    const highlighted = text.substring(0, index) + 
                        `<span class="highlight">${text.substring(index, index + term.length)}</span>` + 
                        text.substring(index + term.length);
                    li.innerHTML = highlighted;
                } else {
                    li.textContent = text;
                }
            } else {
                li.style.display = 'none';
            }
        });

        let noResults = countryOptions.querySelector('.no-results');
        if (!hasResults) {
            if (!noResults) {
                noResults = document.createElement('li');
                noResults.className = 'no-results';
                noResults.textContent = 'No countries found';
                countryOptions.appendChild(noResults);
            }
            noResults.style.display = '';
        } else if (noResults) {
            noResults.style.display = 'none';
        }
    }

    function selectCountry(value, text) {
        countryInput.value = text;
        countryHidden.value = value;
        selectedCountry = value;
        countryDropdown.classList.remove('open');
        comboboxToggle.classList.remove('open');
        countrySearch.value = '';
        filterCountries('');
        validateField('country');
        countryInput.classList.remove('error');
        countryInput.classList.add('success');
        clearFieldError('country');
    }

    countryOptions.addEventListener('click', function(e) {
        const li = e.target.closest('li');
        if (li && !li.classList.contains('no-results')) {
            const value = li.dataset.value;
            const text = li.textContent.replace(/<span class="highlight">|<\/span>/g, '').trim();
            selectCountry(value, text);
        }
    });

    countryOptions.addEventListener('keydown', function(e) {
        const items = Array.from(countryOptions.querySelectorAll('li:not(.no-results)'));
        const current = items.findIndex(li => li.classList.contains('active'));
        let newIndex = current;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            newIndex = Math.min(current + 1, items.length - 1);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            newIndex = Math.max(current - 1, 0);
        } else if (e.key === 'Enter' && current >= 0) {
            e.preventDefault();
            const li = items[current];
            const value = li.dataset.value;
            const text = li.textContent.replace(/<span class="highlight">|<\/span>/g, '').trim();
            selectCountry(value, text);
            return;
        } else if (e.key === 'Escape') {
            toggleDropdown(false);
            return;
        }

        items.forEach((li, index) => {
            li.classList.toggle('active', index === newIndex);
            if (index === newIndex) {
                li.scrollIntoView({ block: 'nearest' });
            }
        });
    });

    countrySearch.addEventListener('input', function() {
        filterCountries(this.value);
    });

    document.addEventListener('click', function(e) {
        if (!e.target.closest('.combobox-container')) {
            toggleDropdown(false);
        }
    });

    // ===== CHARACTER COUNTER =====
    const charCount = document.getElementById('charCount');
    fields.bio.addEventListener('input', function() {
        const remaining = 500 - this.value.length;
        charCount.textContent = this.value.length;
        charCount.style.color = remaining < 50 ? '#e17055' : '#999';
        if (this.value.length > 500) {
            this.value = this.value.substring(0, 500);
            charCount.textContent = '500';
        }
    });

    // ===== PASSWORD TOGGLE =====
    const togglePassword = document.querySelector('.toggle-password');
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const input = fields.password;
            const icon = this.querySelector('i');
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }

    // ===== FILE UPLOAD =====
    const fileUploadArea = document.getElementById('fileUploadArea');
    const filePreview = document.getElementById('filePreview');
    const previewImage = document.getElementById('previewImage');
    const removeFileBtn = document.getElementById('removeFile');

    fileUploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('dragover');
    });

    fileUploadArea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        this.classList.remove('dragover');
    });

    fileUploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fields.profileImage.files = files;
            handleFilePreview(files[0]);
        }
    });

    fields.profileImage.addEventListener('change', function() {
        if (this.files.length > 0) {
            handleFilePreview(this.files[0]);
        }
    });

    function handleFilePreview(file) {
        const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            showFieldError('profileImage', 'Please upload a valid image file (JPEG, PNG, GIF, WEBP)');
            fields.profileImage.classList.add('error');
            fields.profileImage.classList.remove('success');
            fields.profileImage.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showFieldError('profileImage', `Image size ${(file.size / 1024 / 1024).toFixed(1)}MB exceeds 5MB limit`);
            fields.profileImage.classList.add('error');
            fields.profileImage.classList.remove('success');
            fields.profileImage.value = '';
            return;
        }

        clearFieldError('profileImage');
        fields.profileImage.classList.remove('error');
        fields.profileImage.classList.add('success');

        const reader = new FileReader();
        reader.onload = function(e) {
            previewImage.src = e.target.result;
            filePreview.style.display = 'inline-block';
            fileUploadArea.style.display = 'none';
        };
        reader.readAsDataURL(file);
    }

    removeFileBtn.addEventListener('click', function() {
        fields.profileImage.value = '';
        filePreview.style.display = 'none';
        fileUploadArea.style.display = 'block';
        previewImage.src = '';
        clearFieldError('profileImage');
        fields.profileImage.classList.remove('success', 'error');
    });

    // ===== VALIDATION =====
    function validateField(fieldName) {
        const field = fields[fieldName];
        if (!field) return true;

        let value = field.value ? field.value.trim() : '';
        let isValid = true;
        let errorMessage = '';

        switch(fieldName) {
            case 'fullName':
                if (value.length === 0) {
                    errorMessage = 'Full name is required';
                    isValid = false;
                } else if (value.length < 2) {
                    errorMessage = 'Full name must be at least 2 characters long';
                    isValid = false;
                } else if (value.length > 50) {
                    errorMessage = 'Full name cannot exceed 50 characters';
                    isValid = false;
                } else if (!/^[A-Za-z\s\-']+$/.test(value)) {
                    errorMessage = 'Name can only contain letters, spaces, hyphens, and apostrophes';
                    isValid = false;
                } else if (/\d/.test(value)) {
                    errorMessage = 'Name cannot contain numbers';
                    isValid = false;
                }
                break;

            case 'email':
                const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                if (value.length === 0) {
                    errorMessage = 'Email address is required';
                    isValid = false;
                } else if (!emailRegex.test(value)) {
                    errorMessage = 'Please enter a valid email address (e.g., name@domain.com)';
                    isValid = false;
                } else if (value.length > 100) {
                    errorMessage = 'Email address cannot exceed 100 characters';
                    isValid = false;
                }
                break;

            case 'password':
                if (value.length === 0) {
                    errorMessage = 'Password is required';
                    isValid = false;
                } else if (value.length < 8) {
                    errorMessage = 'Password must be at least 8 characters long';
                    isValid = false;
                } else if (!/\d/.test(value)) {
                    errorMessage = 'Password must contain at least one number (0-9)';
                    isValid = false;
                } else if (!/[A-Z]/.test(value)) {
                    errorMessage = 'Password must contain at least one uppercase letter (A-Z)';
                    isValid = false;
                } else if (!/[a-z]/.test(value)) {
                    errorMessage = 'Password must contain at least one lowercase letter (a-z)';
                    isValid = false;
                } else if (/\s/.test(value)) {
                    errorMessage = 'Password cannot contain spaces';
                    isValid = false;
                }
                break;

            case 'dob':
                if (!value) {
                    errorMessage = 'Date of birth is required';
                    isValid = false;
                } else {
                    const dobDate = new Date(value);
                    const today = new Date();
                    if (isNaN(dobDate.getTime())) {
                        errorMessage = 'Please select a valid date from the calendar';
                        isValid = false;
                    } else {
                        let age = today.getFullYear() - dobDate.getFullYear();
                        const monthDiff = today.getMonth() - dobDate.getMonth();
                        const dayDiff = today.getDate() - dobDate.getDate();
                        if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
                            age--;
                        }
                        if (age < 18) {
                            errorMessage = `You must be at least 18 years old. You are ${age} years old.`;
                            isValid = false;
                        } else if (age > 120) {
                            errorMessage = 'Please enter a valid date of birth (age cannot exceed 120 years)';
                            isValid = false;
                        }
                    }
                }
                break;

            case 'country':
                if (!selectedCountry && !countryHidden.value) {
                    errorMessage = 'Please select a country from the dropdown';
                    isValid = false;
                }
                break;

            case 'bio':
                if (value.length > 500) {
                    errorMessage = 'Bio cannot exceed 500 characters';
                    isValid = false;
                }
                break;

            case 'profileImage':
                if (!field.files || field.files.length === 0) {
                    errorMessage = 'Profile image is required';
                    isValid = false;
                } else {
                    const file = field.files[0];
                    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
                    if (!validTypes.includes(file.type)) {
                        errorMessage = 'Please upload a valid image (JPEG, PNG, GIF, WEBP)';
                        isValid = false;
                    } else if (file.size > 5 * 1024 * 1024) {
                        errorMessage = `Image size ${(file.size / 1024 / 1024).toFixed(1)}MB exceeds 5MB limit`;
                        isValid = false;
                    }
                }
                break;
        }

        if (!isValid) {
            showFieldError(fieldName, errorMessage);
            field.classList.add('error');
            field.classList.remove('success');
        } else {
            clearFieldError(fieldName);
            field.classList.remove('error');
            field.classList.add('success');
        }

        return isValid;
    }

    function showFieldError(fieldName, message) {
        const errorEl = errorElements[fieldName];
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.style.color = '#e17055';
        }
    }

    function clearFieldError(fieldName) {
        const errorEl = errorElements[fieldName];
        if (errorEl) {
            errorEl.textContent = '';
        }
    }

    // Real-time validation
    Object.keys(fields).forEach(fieldName => {
        const field = fields[fieldName];
        if (field) {
            field.addEventListener('blur', function() {
                validateField(fieldName);
            });
            
            field.addEventListener('input', function() {
                clearFieldError(fieldName);
                this.classList.remove('error');
                this.classList.remove('success');
            });
        }
    });

    // ===== TOAST =====
    function showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
        toast.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100px)';
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }

    // ===== FORM SUBMISSION =====
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        let allValid = true;
        Object.keys(fields).forEach(fieldName => {
            if (!validateField(fieldName)) {
                allValid = false;
            }
        });

        if (!allValid) {
            showToast('⚠️ Please fix all validation errors before submitting', 'error');
            const firstError = document.querySelector('.error-message:not(:empty)');
            if (firstError) {
                firstError.closest('.form-group').scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        submitBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoading.style.display = 'inline';

        const formData = new FormData();
        formData.append('fullName', fields.fullName.value.trim());
        formData.append('email', fields.email.value.trim().toLowerCase());
        formData.append('password', fields.password.value);
        formData.append('dob', fields.dob.value);
        formData.append('country', countryHidden.value);
        formData.append('bio', fields.bio.value.trim());
        
        if (fields.profileImage.files.length > 0) {
            formData.append('profileImage', fields.profileImage.files[0]);
        }

        try {
            const response = await fetch('http://localhost:3000/api/submit', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                showToast('✅ ' + result.message, 'success');
                setTimeout(() => {
                    form.reset();
                    Object.keys(fields).forEach(key => {
                        const field = fields[key];
                        if (field) {
                            field.classList.remove('success', 'error');
                        }
                        clearFieldError(key);
                    });
                    filePreview.style.display = 'none';
                    fileUploadArea.style.display = 'block';
                    previewImage.src = '';
                    charCount.textContent = '0';
                    charCount.style.color = '#999';
                    countryInput.value = '';
                    countryHidden.value = '';
                    selectedCountry = '';
                    setMaxDate();
                }, 2000);
            } else {
                if (result.errors) {
                    Object.keys(result.errors).forEach(fieldName => {
                        if (errorElements[fieldName]) {
                            showFieldError(fieldName, result.errors[fieldName]);
                            const field = fields[fieldName];
                            if (field) {
                                field.classList.add('error');
                                field.classList.remove('success');
                            }
                        }
                    });
                    showToast('❌ Please fix the validation errors', 'error');
                    const firstError = document.querySelector('.error-message:not(:empty)');
                    if (firstError) {
                        firstError.closest('.form-group').scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                } else {
                    showToast(result.message || 'Submission failed. Please try again.', 'error');
                }
            }
        } catch (error) {
            console.error('Submission error:', error);
            showToast('❌ Network error. Please check your connection.', 'error');
        } finally {
            submitBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
        }
    });

    // ===== RESET =====
    const resetBtn = document.querySelector('.reset-btn');
    resetBtn.addEventListener('click', function() {
        setTimeout(() => {
            Object.keys(fields).forEach(key => {
                const field = fields[key];
                if (field) {
                    field.classList.remove('success', 'error');
                }
                clearFieldError(key);
            });
            filePreview.style.display = 'none';
            fileUploadArea.style.display = 'block';
            previewImage.src = '';
            charCount.textContent = '0';
            charCount.style.color = '#999';
            countryInput.value = '';
            countryHidden.value = '';
            selectedCountry = '';
            setMaxDate();
        }, 100);
    });
});