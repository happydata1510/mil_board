// app.js

// -----------------------------------------------------------------------------
// 1. 전역 변수 및 상수 설정
// -----------------------------------------------------------------------------

// 로컬 스토리지에 공지사항 데이터를 저장할 때 사용할 키입니다.
// 이 키를 통해 데이터를 저장하고 다시 불러올 수 있습니다.
const LOCAL_STORAGE_KEY = 'mil_board_announcements';

// 현재 수정 중인 공지사항의 ID를 저장하는 변수입니다.
// 이 값이 null이면 새 공지사항을 작성 중이고, 특정 ID가 있으면 해당 공지사항을 수정 중임을 나타냅니다.
let editingAnnouncementId = null;

// 현재 적용된 검색어를 저장하는 변수입니다.
let currentSearchTerm = '';

// -----------------------------------------------------------------------------
// 2. 공지사항 데이터 관리 함수
// -----------------------------------------------------------------------------

/**
 * 로컬 스토리지에서 공지사항 목록을 불러옵니다.
 * @returns {Array<Object>} 저장된 공지사항 객체들의 배열. 없으면 빈 배열을 반환합니다.
 */
function loadAnnouncements() {
    // 로컬 스토리지에서 'mil_board_announcements' 키로 저장된 데이터를 가져옵니다.
    const storedAnnouncements = localStorage.getItem(LOCAL_STORAGE_KEY);
    // 데이터가 있으면 JSON 문자열을 객체 배열로 파싱하고, 없으면 빈 배열을 반환합니다.
    return storedAnnouncements ? JSON.parse(storedAnnouncements) : [];
}

/**
 * 주어진 공지사항 목록을 로컬 스토리지에 저장합니다.
 * @param {Array<Object>} announcements - 저장할 공지사항 객체들의 배열.
 */
function saveAnnouncements(announcements) {
    // 공지사항 배열을 JSON 문자열로 변환하여 로컬 스토리지에 저장합니다.
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(announcements));
}

// -----------------------------------------------------------------------------
// 3. HTML 요소 생성 및 렌더링 함수
// -----------------------------------------------------------------------------

/**
 * 공지사항 목록을 화면에 렌더링(표시)합니다.
 * 최신 공지가 맨 위에 오도록 정렬하며, 검색어에 따라 필터링할 수 있습니다.
 * @param {string} searchTerm - (선택 사항) 공지 제목을 검색할 검색어.
 */
function renderAnnouncements(searchTerm = currentSearchTerm) {
    // 공지사항이 표시될 컨테이너 요소를 가져옵니다.
    const announcementsContainer = document.getElementById('announcements-container');
    const totalCountElement = document.getElementById('total-announcements-count');
    const resetSearchButton = document.getElementById('reset-search-button');

    // 기존에 컨테이너에 있던 모든 내용을 지웁니다. 새로운 목록으로 덮어쓰기 위함입니다.
    announcementsContainer.innerHTML = '';

    // 로컬 스토리지에서 전체 공지사항 목록을 불러옵니다.
    let allAnnouncements = loadAnnouncements();

    // 총 공지 수 업데이트 (필터링되지 않은 전체 공지 기준)
    totalCountElement.textContent = `총 공지 수: ${allAnnouncements.length}건`;

    let displayAnnouncements = [...allAnnouncements]; // 실제 화면에 표시할 공지사항 배열 (원본 배열을 변경하지 않기 위해 복사)

    // 검색어가 있고, 비어있지 않다면 필터링을 적용합니다.
    if (searchTerm.trim() !== '') {
        displayAnnouncements = displayAnnouncements.filter(announcement =>
            announcement.title.toLowerCase().includes(searchTerm.toLowerCase())
        );
        // 검색 초기화 버튼을 표시합니다.
        resetSearchButton.style.display = 'inline-block';
    } else {
        // 검색어가 없으면 검색 초기화 버튼을 숨깁니다.
        resetSearchButton.style.display = 'none';
    }

    // 공지사항을 등록일시(date)를 기준으로 내림차순(최신순)으로 정렬합니다.
    displayAnnouncements.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // 필터링된 공지사항이 없는 경우 메시지를 표시합니다.
    if (displayAnnouncements.length === 0) {
        const noAnnouncementsMessage = document.createElement('p');
        noAnnouncementsMessage.textContent = searchTerm.trim() !== '' ? '검색 결과가 없습니다.' : '등록된 공지가 없습니다.';
        announcementsContainer.appendChild(noAnnouncementsMessage);
        return; // 더 이상 렌더링할 내용이 없으므로 함수를 종료합니다.
    }

    // 각 공지사항 객체를 순회하면서 HTML 요소를 만들고 화면에 추가합니다.
    displayAnnouncements.forEach(announcement => {
        // 개별 공지사항 아이템을 담을 div 요소를 생성합니다.
        const announcementItem = document.createElement('div');
        announcementItem.classList.add('announcement-item'); // CSS 클래스를 추가하여 스타일을 적용합니다.
        announcementItem.dataset.id = announcement.id; // 나중에 삭제 및 보기, 수정 기능을 위해 공지 ID를 데이터 속성으로 저장합니다.

        // 공지 제목을 표시할 h3 요소를 생성합니다.
        const titleElement = document.createElement('h3');
        titleElement.textContent = announcement.title;

        // 공지 내용을 표시할 p 요소를 생성합니다. (미리보기 용도)
        const contentPreviewElement = document.createElement('p');
        // 내용이 길 경우 일정 길이까지만 표시하고 "..."을 붙입니다.
        contentPreviewElement.textContent = announcement.content.length > 100
            ? announcement.content.substring(0, 100) + '...'
            : announcement.content;

        // 작성자와 등록일시 정보를 표시할 div 요소를 생성합니다.
        const metaElement = document.createElement('div');
        metaElement.classList.add('announcement-meta');
        metaElement.textContent = `작성자: ${announcement.author} | 등록일시: ${new Date(announcement.date).toLocaleString()}`;

        // 버튼들을 담을 컨테이너를 생성합니다.
        const buttonContainer = document.createElement('div');
        buttonContainer.style.display = 'flex';
        buttonContainer.style.gap = '10px';

        // '보기' 버튼을 생성합니다.
        const viewButton = document.createElement('button');
        viewButton.textContent = '보기';
        // '보기' 버튼 클릭 시 viewAnnouncementDetails 함수를 호출하도록 이벤트 리스너를 추가합니다.
        viewButton.addEventListener('click', () => viewAnnouncementDetails(announcement.id));

        // '수정' 버튼을 생성합니다.
        const editButton = document.createElement('button');
        editButton.textContent = '수정';
        // '수정' 버튼 클릭 시 startEditAnnouncement 함수를 호출하도록 이벤트 리스너를 추가합니다.
        editButton.addEventListener('click', () => startEditAnnouncement(announcement.id));

        // 삭제 버튼을 생성합니다.
        const deleteButton = document.createElement('button');
        deleteButton.textContent = '삭제';
        deleteButton.classList.add('delete-button'); // 삭제 버튼 전용 CSS 클래스를 추가합니다.
        // 삭제 버튼 클릭 시 deleteAnnouncement 함수를 호출하도록 이벤트 리스너를 추가합니다.
        deleteButton.addEventListener('click', () => deleteAnnouncement(announcement.id));

        // 생성된 요소들을 공지사항 아이템 div에 자식으로 추가합니다.
        const textContentWrapper = document.createElement('div');
        textContentWrapper.appendChild(titleElement);
        textContentWrapper.appendChild(contentPreviewElement); // 미리보기 내용 추가
        textContentWrapper.appendChild(metaElement);

        buttonContainer.appendChild(viewButton);
        buttonContainer.appendChild(editButton); // 수정 버튼 추가
        buttonContainer.appendChild(deleteButton);

        announcementItem.appendChild(textContentWrapper);
        announcementItem.appendChild(buttonContainer); // 버튼 컨테이너 추가

        // 완성된 공지사항 아이템을 컨테이너에 추가합니다.
        announcementsContainer.appendChild(announcementItem);
    });
}

/**
 * 특정 ID를 가진 공지사항의 상세 내용을 화면에 표시합니다.
 * @param {number} idToView - 상세 내용을 볼 공지사항의 고유 ID.
 */
function viewAnnouncementDetails(idToView) {
    const announcements = loadAnnouncements();
    const announcement = announcements.find(ann => ann.id === idToView);

    if (!announcement) {
        alert('공지사항을 찾을 수 없습니다.');
        return;
    }

    // 상세 보기 섹션 요소들을 가져옵니다.
    const detailViewSection = document.getElementById('announcement-detail-view');
    const detailTitle = document.getElementById('detail-title');
    const detailMeta = document.getElementById('detail-meta');
    const detailBody = document.getElementById('detail-body');

    // 상세 내용 채우기
    detailTitle.textContent = announcement.title;
    detailMeta.textContent = `작성자: ${announcement.author} | 등록일시: ${new Date(announcement.date).toLocaleString()}`;
    detailBody.textContent = announcement.content;

    // 상세 보기 섹션을 보이게 하고, 공지 목록 섹션을 숨깁니다.
    document.getElementById('new-announcement').style.display = 'none'; // 새 공지 작성 섹션도 숨김
    document.getElementById('announcements-list').style.display = 'none';
    document.getElementById('search-section').style.display = 'none'; // 검색 섹션도 숨김
    detailViewSection.style.display = 'block';

    // 상세 보기로 이동 시, 수정 중인 상태를 초기화합니다.
    resetFormAndEditingState();
}

/**
 * 상세 보기 화면을 닫고 공지 목록 화면으로 돌아갑니다.
 */
function hideDetailView() {
    // 상세 보기 섹션을 숨기고, 새 공지 작성 및 공지 목록 섹션을 다시 보이게 합니다.
    document.getElementById('announcement-detail-view').style.display = 'none';
    document.getElementById('new-announcement').style.display = 'block'; // 새 공지 작성 섹션 다시 보임
    document.getElementById('announcements-list').style.display = 'block';
    document.getElementById('search-section').style.display = 'block'; // 검색 섹션도 다시 보임
}

/**
 * 특정 공지사항을 수정하기 위해 폼에 내용을 채우고, 상태를 변경합니다.
 * @param {number} idToEdit - 수정할 공지사항의 고유 ID.
 */
function startEditAnnouncement(idToEdit) {
    const announcements = loadAnnouncements();
    const announcementToEdit = announcements.find(ann => ann.id === idToEdit);

    if (!announcementToEdit) {
        alert('수정할 공지사항을 찾을 수 없습니다.');
        return;
    }

    // 수정할 공지사항의 내용을 입력 필드에 채웁니다.
    document.getElementById('announcement-title').value = announcementToEdit.title;
    document.getElementById('announcement-content').value = announcementToEdit.content;
    document.getElementById('announcement-author').value = announcementToEdit.author;

    // 수정 중인 공지사항의 ID를 전역 변수에 저장합니다.
    editingAnnouncementId = idToEdit;

    // 등록 버튼의 텍스트를 '수정 완료'로 변경합니다.
    const submitButton = document.querySelector('#new-announcement button[type="submit"]');
    submitButton.textContent = '수정 완료';

    // 상세 보기 뷰가 열려있었다면 닫습니다.
    hideDetailView();
    // 새 공지 작성 섹션이 보이도록 합니다. (수정 폼이 이 안에 있으므로)
    document.getElementById('new-announcement').style.display = 'block';
    document.getElementById('announcements-list').style.display = 'block';
    document.getElementById('search-section').style.display = 'block'; // 검색 섹션도 다시 보임

    // 사용자가 폼으로 바로 이동하여 수정할 수 있도록 스크롤합니다.
    document.getElementById('new-announcement').scrollIntoView({ behavior: 'smooth' });
}

/**
 * 폼과 수정 상태를 초기화합니다.
 * (새 공지 작성 모드로 되돌립니다.)
 */
function resetFormAndEditingState() {
    const form = document.querySelector('#new-announcement form');
    form.reset(); // 폼 필드 초기화

    // 수정 중인 ID를 초기화합니다.
    editingAnnouncementId = null;

    // 제출 버튼 텍스트를 '등록'으로 되돌립니다.
    const submitButton = document.querySelector('#new-announcement button[type="submit"]');
    submitButton.textContent = '등록';
}

// -----------------------------------------------------------------------------
// 4. 이벤트 핸들러 함수
// -----------------------------------------------------------------------------

/**
 * 새 공지사항 폼 제출 시 호출되는 함수입니다.
 * 폼 데이터를 가져와 새 공지사항을 생성하거나 기존 공지사항을 수정합니다.
 * @param {Event} event - 폼 제출 이벤트 객체.
 */
function handleAnnouncementSubmit(event) {
    event.preventDefault(); // 폼의 기본 제출 동작(페이지 새로고침)을 막습니다.

    // 폼 요소와 입력 필드들을 가져옵니다.
    const form = event.target;
    const titleInput = document.getElementById('announcement-title');
    const contentInput = document.getElementById('announcement-content');
    const authorInput = document.getElementById('announcement-author');

    // 입력 필드들의 현재 값을 가져옵니다.
    const title = titleInput.value.trim(); // .trim()으로 앞뒤 공백을 제거합니다.
    const content = contentInput.value.trim();
    const author = authorInput.value.trim();

    // 필수 입력 필드가 비어있는지 확인합니다.
    if (!title || !content || !author) {
        alert('모든 필드를 입력해주세요.'); // 사용자에게 경고 메시지를 표시합니다.
        return; // 함수 실행을 중단합니다.
    }

    let announcements = loadAnnouncements();

    if (editingAnnouncementId) {
        // 수정 모드: 기존 공지사항을 찾아서 업데이트합니다.
        announcements = announcements.map(announcement => {
            if (announcement.id === editingAnnouncementId) {
                return {
                    ...announcement, // 기존 객체의 모든 속성을 복사
                    title,
                    content,
                    author,
                    date: new Date().toISOString() // 수정일시를 현재 시간으로 업데이트
                };
            }
            return announcement;
        });
    } else {
        // 추가 모드: 새 공지사항 객체를 생성합니다.
        const newAnnouncement = {
            // 고유 ID를 생성합니다. 현재 시간을 밀리초 단위로 사용하여 거의 중복되지 않는 ID를 만듭니다.
            id: Date.now(),
            title,
            content,
            author,
            date: new Date().toISOString() // ISO 8601 형식의 문자열로 현재 시간을 저장합니다.
        };
        // 새 공지사항을 목록에 추가합니다.
        announcements.push(newAnnouncement);
    }

    // 업데이트된 공지사항 목록을 로컬 스토리지에 저장합니다.
    saveAnnouncements(announcements);

    // 폼과 수정 상태를 초기화합니다.
    resetFormAndEditingState();

    // 공지사항 목록을 화면에 다시 렌더링하여 변경사항을 반영합니다.
    // 검색어가 유지된 상태로 렌더링되도록 currentSearchTerm을 전달합니다.
    renderAnnouncements(currentSearchTerm);
}

/**
 * 특정 ID를 가진 공지사항을 삭제합니다.
 * @param {number} idToDelete - 삭제할 공지사항의 고유 ID.
 */
function deleteAnnouncement(idToDelete) {
    // 사용자에게 정말 삭제할 것인지 확인합니다.
    if (!confirm('정말로 이 공지사항을 삭제하시겠습니까?')) {
        return; // 사용자가 '취소'를 누르면 함수를 종료합니다.
    }

    // 현재 공지사항 목록을 불러옵니다.
    let announcements = loadAnnouncements();

    // 삭제할 ID와 일치하지 않는 공지사항만 필터링하여 새로운 배열을 만듭니다.
    announcements = announcements.filter(announcement => announcement.id !== idToDelete);

    // 업데이트된 공지사항 목록을 로컬 스토리지에 저장합니다.
    saveAnnouncements(announcements);

    // 폼과 수정 상태를 초기화합니다. (만약 삭제된 공지가 수정 중이었다면)
    resetFormAndEditingState();

    // 공지사항 목록을 화면에 다시 렌더링하여 삭제된 항목을 반영합니다.
    // 검색어가 유지된 상태로 렌더링되도록 currentSearchTerm을 전달합니다.
    renderAnnouncements(currentSearchTerm);
    // 만약 상세보기가 열려있었다면 닫습니다.
    hideDetailView();
}

/**
 * 검색 입력 필드의 값을 변경할 때마다 호출되는 함수입니다.
 */
function handleSearchInput() {
    const searchTermInput = document.getElementById('search-term');
    currentSearchTerm = searchTermInput.value.trim(); // 현재 검색어 업데이트
    renderAnnouncements(currentSearchTerm); // 검색어에 따라 공지사항 목록 렌더링
}

/**
 * 검색 초기화 버튼 클릭 시 호출되는 함수입니다.
 */
function resetSearch() {
    const searchTermInput = document.getElementById('search-term');
    searchTermInput.value = ''; // 검색 입력 필드 비우기
    currentSearchTerm = ''; // 현재 검색어 초기화
    renderAnnouncements(); // 전체 공지사항 목록 다시 렌더링
}

// -----------------------------------------------------------------------------
// 5. 초기화 및 이벤트 리스너 등록
// -----------------------------------------------------------------------------

// DOMContentLoaded 이벤트는 HTML 문서가 완전히 로드되고 파싱되었을 때 발생합니다.
// 이 이벤트가 발생한 후에 스크립트 코드를 실행해야 HTML 요소를 안전하게 조작할 수 있습니다.
document.addEventListener('DOMContentLoaded', () => {
    // 페이지 로드 시 기존 공지사항 목록을 화면에 표시합니다.
    renderAnnouncements();

    // 새 공지사항 폼 요소를 가져옵니다.
    const newAnnouncementForm = document.querySelector('#new-announcement form');
    // 폼 제출 이벤트(submit)가 발생하면 handleAnnouncementSubmit 함수를 호출하도록 이벤트 리스너를 등록합니다.
    newAnnouncementForm.addEventListener('submit', handleAnnouncementSubmit);

    // 상세 보기 닫기 버튼에 이벤트 리스너를 등록합니다.
    const closeDetailButton = document.getElementById('close-detail-view');
    if (closeDetailButton) { // 버튼이 존재하는지 확인
        closeDetailButton.addEventListener('click', hideDetailView);
    }

    // 검색 입력 필드와 버튼에 이벤트 리스너를 등록합니다.
    const searchTermInput = document.getElementById('search-term');
    const searchButton = document.getElementById('search-button');
    const resetSearchButton = document.getElementById('reset-search-button');

    // 검색 입력 필드의 값이 변경될 때마다 검색을 수행합니다.
    searchTermInput.addEventListener('input', handleSearchInput);
    // 검색 버튼 클릭 시 검색을 수행합니다. (input 이벤트와 중복될 수 있지만, 명시적으로 버튼 클릭을 지원)
    searchButton.addEventListener('click', handleSearchInput);
    // 검색 초기화 버튼 클릭 시 검색을 초기화합니다.
    resetSearchButton.addEventListener('click', resetSearch);
});