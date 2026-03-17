"use strict";

window.AllowBackFromHistory = false;

function CheckLocation() {
    var start = "#go_to_message";
    var hash = location.hash;
    if (hash.substr(0, start.length) == start) {
        var messageId = parseInt(hash.substr(start.length));
        if (messageId) {
            GoToMessage(messageId);
        }
    } else if (hash == "#allow_back") {
        window.AllowBackFromHistory = true;
    }
    
    // Добавляем поиск и кнопки
    addSearchBar();
    addCopyButtons();
    
    // Корректируем отступ после добавления поиска
    setTimeout(adjustPagePadding, 100);
}

// Функция для корректировки отступа
function adjustPagePadding() {
    var header = document.querySelector('.page_header');
    var pageBody = document.querySelector('.page_body');
    var searchContainer = document.getElementById('searchContainer');
    
    if (header && pageBody) {
        // Вычисляем новую высоту шапки с учетом поиска
        var headerHeight = header.offsetHeight;
        
        // Устанавливаем отступ для тела страницы
        pageBody.style.paddingTop = headerHeight + 'px';
        
        // Добавляем обработчик изменения размера окна
        window.addEventListener('resize', function() {
            pageBody.style.paddingTop = header.offsetHeight + 'px';
        });
    }
}

// Функция прокрутки к элементу с учетом плавающей шапки
function SmartScrollToElement(element) {
    if (!element) return;
    
    var header = document.querySelector('.page_header');
    var headerHeight = header ? header.offsetHeight : 64;
    
    var elementPosition = element.getBoundingClientRect().top + window.scrollY;
    var offsetPosition = elementPosition - headerHeight - 10; // 10px дополнительного отступа
    
    window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
    });
    
    // Подсветка элемента
    AddClass(element, "selected");
    setTimeout(function () {
        RemoveClass(element, "selected");
    }, 1000);
}

// Функция для добавления строки поиска
function addSearchBar() {
    // Проверяем, не добавлен ли уже поиск
    if (document.getElementById('searchContainer')) return;
    
    // Создаем контейнер для поиска
    var header = document.querySelector('.page_header .content');
    if (!header) return;
    
    var searchContainer = document.createElement('div');
    searchContainer.id = 'searchContainer';
    searchContainer.style.padding = '0 24px 20px 24px';
    searchContainer.style.borderBottom = '1px solid #e3e6e8';
    
    var searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.id = 'searchInput';
    searchInput.placeholder = '🔍 Поиск по сообщениям...';
    searchInput.style.width = '100%';
    searchInput.style.padding = '12px 16px';
    searchInput.style.border = '1px solid #e3e6e8';
    searchInput.style.borderRadius = '24px';
    searchInput.style.fontSize = '14px';
    searchInput.style.outline = 'none';
    searchInput.style.boxSizing = 'border-box';
    searchInput.style.transition = 'all 0.2s ease';
    
    // Эффект фокуса
    searchInput.onfocus = function() {
        this.style.borderColor = '#168acd';
        this.style.boxShadow = '0 0 0 2px rgba(22,138,205,0.1)';
    };
    searchInput.onblur = function() {
        this.style.borderColor = '#e3e6e8';
        this.style.boxShadow = 'none';
    };
    
    // Темная тема
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        searchInput.style.backgroundColor = '#2c333d';
        searchInput.style.borderColor = '#323a45';
        searchInput.style.color = '#ffffff';
        searchInput.style.placeholder = '#91979e';
    }
    
    var searchStats = document.createElement('div');
    searchStats.id = 'searchStats';
    searchStats.style.marginTop = '8px';
    searchStats.style.fontSize = '12px';
    searchStats.style.color = '#70777b';
    searchStats.style.textAlign = 'right';
    
    searchContainer.appendChild(searchInput);
    searchContainer.appendChild(searchStats);
    
    // Вставляем после заголовка
    header.appendChild(searchContainer);
    
    // Добавляем обработчик поиска
    searchInput.addEventListener('keyup', filterMessages);
}

// Функция фильтрации сообщений
function filterMessages() {
    var filter = document.getElementById('searchInput').value.toLowerCase();
    var messages = document.querySelectorAll('.message.default');
    var serviceMessages = document.querySelectorAll('.message.service');
    var firstVisibleMessage = null;
    var visibleCount = 0;
    
    // Сначала скрываем все служебные сообщения
    serviceMessages.forEach(function(msg) {
        msg.style.display = 'none';
    });
    
    // Фильтруем обычные сообщения
    messages.forEach(function(msg) {
        var textElement = msg.querySelector('.text');
        var text = textElement ? textElement.innerText.toLowerCase() : '';
        
        if (text.includes(filter) || filter === '') {
            msg.style.display = '';
            visibleCount++;
            
            // Запоминаем первое видимое сообщение
            if (!firstVisibleMessage) {
                firstVisibleMessage = msg;
            }
            
            // Показываем служебное сообщение (дату) перед этим сообщением
            var prevMsg = msg.previousElementSibling;
            while (prevMsg) {
                if (prevMsg.classList.contains('message.service')) {
                    prevMsg.style.display = '';
                    break;
                }
                prevMsg = prevMsg.previousElementSibling;
            }
        } else {
            msg.style.display = 'none';
        }
    });
    
    // Обновляем статистику
    var stats = document.getElementById('searchStats');
    if (stats) {
        if (filter === '') {
            stats.innerText = '';
        } else {
            stats.innerText = 'Найдено сообщений: ' + visibleCount;
        }
    }
    
    // Прокручиваем к первому результату, если есть результаты и поиск не пустой
    if (filter !== '' && firstVisibleMessage) {
        SmartScrollToElement(firstVisibleMessage);
    }
}

// Функция для добавления кнопок копирования
function addCopyButtons() {
    var messages = document.querySelectorAll('.message.default');
    
    messages.forEach(function(msg, index) {
        // Проверяем, не добавлена ли уже кнопка
        if (msg.querySelector('.copy-button')) return;
        
        var fromNameDiv = msg.querySelector('.from_name');
        if (!fromNameDiv) return;
        
        var copyBtn = document.createElement('span');
        copyBtn.className = 'copy-button';
        copyBtn.innerHTML = ' 📋';
        copyBtn.style.cursor = 'pointer';
        copyBtn.style.opacity = '0.5';
        copyBtn.style.marginLeft = '8px';
        copyBtn.style.fontSize = '12px';
        copyBtn.style.userSelect = 'none';
        copyBtn.style.transition = 'opacity 0.2s ease';
        copyBtn.title = 'Копировать сообщение';
        
        // Добавляем ID для отслеживания
        copyBtn.setAttribute('data-message-id', msg.id || 'msg-' + index);
        
        // Обработчик копирования
        copyBtn.onclick = function(e) {
            e.stopPropagation();
            
            var textElement = msg.querySelector('.text');
            var mediaElement = msg.querySelector('.media_wrap');
            var text = '';
            
            if (textElement) {
                text = textElement.innerText;
            } else if (mediaElement) {
                // Если это медиа без текста
                var mediaTitle = mediaElement.querySelector('.title');
                text = mediaTitle ? mediaTitle.innerText : '[Медиафайл]';
            }
            
            if (text) {
                navigator.clipboard.writeText(text).then(function() {
                    // Визуальный отклик
                    copyBtn.innerHTML = ' ✅';
                    copyBtn.style.opacity = '1';
                    setTimeout(function() {
                        copyBtn.innerHTML = ' 📋';
                        copyBtn.style.opacity = '0.5';
                    }, 1000);
                    
                    ShowToast('Сообщение скопировано');
                }).catch(function() {
                    ShowToast('Ошибка копирования');
                });
            } else {
                ShowToast('Нет текста для копирования');
            }
        };
        
        // Эффект наведения
        copyBtn.onmouseover = function() {
            this.style.opacity = '1';
        };
        copyBtn.onmouseout = function() {
            if (this.innerHTML === ' 📋') {
                this.style.opacity = '0.5';
            }
        };
        
        fromNameDiv.appendChild(copyBtn);
    });
}

function ShowToast(text) {
    var container = document.createElement("div");
    container.className = "toast_container";
    var inner = container.appendChild(document.createElement("div"));
    inner.className = "toast_body";
    inner.appendChild(document.createTextNode(text));
    var appended = document.body.appendChild(container);
    setTimeout(function () {
        AddClass(appended, "toast_shown");
        setTimeout(function () {
            RemoveClass(appended, "toast_shown");
            setTimeout(function () {
                document.body.removeChild(appended);
            }, 3000);
        }, 3000);
    }, 0);
}

function ShowHashtag(tag) {
    ShowToast("This is a hashtag '#" + tag + "' link.");
    return false;
}

function ShowCashtag(tag) {
    ShowToast("This is a cashtag '$" + tag + "' link.");
    return false;
}

function ShowBotCommand(command) {
    ShowToast("This is a bot command '/" + command + "' link.");
    return false;
}

function ShowMentionName() {
    ShowToast("This is a link to a user mentioned by name.");
    return false;
}

function ShowNotLoadedEmoji() {
    ShowToast("This custom emoji is not included, change data exporting settings to download.");
    return false;
}

function ShowNotAvailableEmoji() {
    ShowToast("This custom emoji is not available.");
    return false;
}

function ShowTextCopied(content) {
    navigator.clipboard.writeText(content);
    ShowToast("Text copied to clipboard.");
    return false;
}

function ShowSpoiler(target) {
    if (target.classList.contains("hidden")) {
        target.classList.toggle("hidden");
    }
}

function AddClass(element, name) {
    var current = element.className;
    var expression = new RegExp('(^|\\s)' + name + '(\\s|$)', 'g');
    if (expression.test(current)) {
        return;
    }
    element.className = current + ' ' + name;
}

function RemoveClass(element, name) {
    var current = element.className;
    var expression = new RegExp('(^|\\s)' + name + '(\\s|$)', '');
    var match = expression.exec(current);
    while ((match = expression.exec(current)) != null) {
        if (match[1].length > 0 && match[2].length > 0) {
            current = current.substr(0, match.index + match[1].length)
                + current.substr(match.index + match[0].length);
        } else {
            current = current.substr(0, match.index)
                + current.substr(match.index + match[0].length);
        }
    }
    element.className = current;
}

function EaseOutQuad(t) {
    return t * t;
}

function EaseInOutQuad(t) {
    return (t < 0.5) ? (2 * t * t) : ((4 - 2 * t) * t - 1);
}

function ScrollHeight() {
    if ("innerHeight" in window) {
        return window.innerHeight;
    } else if (document.documentElement) {
        return document.documentElement.clientHeight;
    }
    return document.body.clientHeight;
}

function ScrollTo(top, callback) {
    var html = document.documentElement;
    var current = html.scrollTop;
    var delta = top - current;
    var finish = function () {
        html.scrollTop = top;
        if (callback) {
            callback();
        }
    };
    if (!window.performance.now || delta == 0) {
        finish();
        return;
    }
    var transition = EaseOutQuad;
    var max = 300;
    if (delta < -max) {
        current = top + max;
        delta = -max;
    } else if (delta > max) {
        current = top - max;
        delta = max;
    } else {
        transition = EaseInOutQuad;
    }
    var duration = 150;
    var interval = 7;
    var time = window.performance.now();
    var animate = function () {
        var now = window.performance.now();
        if (now >= time + duration) {
            finish();
            return;
        }
        var dt = (now - time) / duration;
        html.scrollTop = Math.round(current + delta * transition(dt));
        setTimeout(animate, interval);
    };
    setTimeout(animate, interval);
}

function ScrollToElement(element, callback) {
    var header = document.getElementsByClassName("page_header")[0];
    var headerHeight = header.offsetHeight;
    var html = document.documentElement;
    var scrollHeight = ScrollHeight();
    var available = scrollHeight - headerHeight;
    var padding = 10;
    var top = element.offsetTop;
    var height = element.offsetHeight;
    var desired = top
        - Math.max((available - height) / 2, padding)
        - headerHeight;
    var scrollTopMax = html.offsetHeight - scrollHeight;
    ScrollTo(Math.min(desired, scrollTopMax), callback);
}

function GoToMessage(messageId) {
    var element = document.getElementById("message" + messageId);
    if (element) {
        var hash = "#go_to_message" + messageId;
        if (location.hash != hash) {
            location.hash = hash;
        }
        SmartScrollToElement(element);
    } else {
        ShowToast("This message was not exported. Maybe it was deleted.");
    }
    return false;
}

function GoBack(anchor) {
    if (!window.AllowBackFromHistory) {
        return true;
    }
    history.back();
    if (!anchor || !anchor.getAttribute) {
        return true;
    }
    var destination = anchor.getAttribute("href");
    if (!destination) {
        return true;
    }
    setTimeout(function () {
        location.href = destination;
    }, 100);
    return false;
}