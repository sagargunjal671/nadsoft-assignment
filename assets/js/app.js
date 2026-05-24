const RATY_IMG = 'https://cdn.jsdelivr.net/npm/raty-js@3.0.0/lib/images/';
let deleteId = null;

function esc(s) {
    return $('<div>').text(s == null ? '' : s).html();
}

// shared options so every read-only render uses the same image URLs
function renderStars($el) {
    $el.empty().raty({
        readOnly: true,
        score: function () { return $(this).data('score'); },
        half: true,
        starOff: RATY_IMG + 'star-off.png',
        starOn:  RATY_IMG + 'star-on.png',
        starHalf:RATY_IMG + 'star-half.png'
    });
}

$(document).ready(function () {
    loadBusinesses();

    $('#btnAddBusiness').on('click', function () {
        $('#businessForm')[0].reset();
        $('#businessId').val('');
        $('#businessModalTitle').text('Add Business');
        new bootstrap.Modal('#businessModal').show();
    });

    // delegated - rows are dynamic
    $('#businessTable').on('click', '.btn-edit', function () {
        const $row = $(this).closest('tr');
        $('#businessId').val($row.data('id'));
        $('#name').val($row.find('td').eq(1).text());
        $('#address').val($row.find('td').eq(2).text());
        $('#phone').val($row.find('td').eq(3).text());
        $('#email').val($row.find('td').eq(4).text());
        $('#businessModalTitle').text('Edit Business');
        new bootstrap.Modal('#businessModal').show();
    });

    $('#businessForm').on('submit', function (e) {
        e.preventDefault();
        const id = $('#businessId').val();
        const action = id ? 'update' : 'add';

        $.post('api/businesses.php?action=' + action, $(this).serialize(), function (res) {
            if (!res.success) {
                alert('Error: ' + (res.message || 'Could not save'));
                return;
            }
            bootstrap.Modal.getInstance('#businessModal').hide();
            loadBusinesses();
        }, 'json');
    });

    $('#businessTable').on('click', '.btn-delete', function () {
        deleteId = $(this).closest('tr').data('id');
        new bootstrap.Modal('#deleteModal').show();
    });

    $('#btnConfirmDelete').on('click', function () {
        $.post('api/businesses.php?action=delete', { id: deleteId }, function (res) {
            if (!res.success) {
                alert('Error: ' + (res.message || 'Could not delete'));
                return;
            }
            bootstrap.Modal.getInstance('#deleteModal').hide();
            $('tr[data-id="' + deleteId + '"]').remove();
            deleteId = null;
        }, 'json');
    });

    $('#businessTable').on('click', '.rating-display', function () {
        const businessId = $(this).closest('tr').data('id');
        $('#ratingForm')[0].reset();
        $('#ratingBusinessId').val(businessId);
        $('#ratingValue').val('');

        // re-init each time so stars don't stack on second open
        $('#ratyInput').empty().raty({
            half: true,
            score: 0,
            click: function (score) {
                $('#ratingValue').val(score);
            },
            starOff: RATY_IMG + 'star-off.png',
            starOn:  RATY_IMG + 'star-on.png',
            starHalf:RATY_IMG + 'star-half.png'
        });

        new bootstrap.Modal('#ratingModal').show();
    });

    $('#ratingForm').on('submit', function (e) {
        e.preventDefault();

        if (!$('#ratingValue').val()) {
            alert('Pick a rating first.');
            return;
        }

        $.post('api/ratings.php?action=submit', $(this).serialize(), function (res) {
            if (!res.success) {
                alert('Error: ' + (res.message || 'Could not submit rating'));
                return;
            }
            bootstrap.Modal.getInstance('#ratingModal').hide();

            // update only the affected row
            const businessId = $('#ratingBusinessId').val();
            const $cell = $('tr[data-id="' + businessId + '"] .rating-display');
            $cell.data('score', res.avg_rating);
            renderStars($cell);
        }, 'json');
    });
});

function loadBusinesses() {
    $.getJSON('api/businesses.php?action=list', function (res) {
        const $tbody = $('#businessTable');
        $tbody.empty();

        if (!res.success || res.data.length === 0) {
            $tbody.append('<tr><td colspan="7" class="text-center text-muted">No businesses found.</td></tr>');
            return;
        }

        res.data.forEach(function (b) {
            $tbody.append(`
                <tr data-id="${b.id}">
                    <td>${b.id}</td>
                    <td>${esc(b.name)}</td>
                    <td>${esc(b.address)}</td>
                    <td>${esc(b.phone)}</td>
                    <td>${esc(b.email)}</td>
                    <td class="text-center">
                        <button class="btn btn-sm btn-warning btn-edit">Edit</button>
                        <button class="btn btn-sm btn-danger btn-delete">Delete</button>
                    </td>
                    <td><div class="rating-display" data-score="${b.avg_rating}" style="cursor:pointer;"></div></td>
                </tr>
            `);
        });

        renderStars($('.rating-display'));
    });
}
