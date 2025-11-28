var updateBtns = document.getElementsByClassName('update-cart')

for (i = 0; i < updateBtns.length; i++) {
	updateBtns[i].addEventListener('click', function(){
		var productId = this.dataset.product
		var action = this.dataset.action
		console.log('productId:', productId, 'Action:', action)

        console.log('USER:', USER)
        if (USER == 'AnonymousUser'){
            addCookieItem(productId, action)
                    
        }else{
            updateUserOrder(productId, action)
        }


    })
}

function updateUserOrder(productId, action){
	console.log('User is authenticated, sending data...')

		var url = '/update_item/'

		fetch(url, {
			method:'POST',
			headers:{
				'Content-Type':'application/json',
				'X-CSRFToken':csrftoken,
			}, 
			body:JSON.stringify({'productId':productId, 'action':action})
		})
		.then((response) => {
		   return response.json();
		})
		.then((data) => {
            console.log('Updated Data:', data);

            // Update NAVBAR cart count
            let cartTotal = document.getElementById('cart-total');
            if (cartTotal) {
                cartTotal.innerText = data.cartItems;
            }

            // Update CART PAGE quantity (if currently on cart page)
            let cartRow = document.querySelector(`.cart-row [data-product="${productId}"]`).closest('.cart-row');
            if (cartRow) {
                // Now find the new quantity display element inside that row
                let qtyElement = cartRow.querySelector('.item-quantity-display'); 
        
                if (qtyElement) {
                    qtyElement.innerText = data.quantity;
                }
                let itemTotalElement = cartRow.querySelector('div:last-child p');
                if (itemTotalElement) {
                    // Assuming your Django view returns the new item_total in 'data'
                    // If not, you'll need to calculate or return it from the backend.
                    // For now, let's assume 'data' returns item_total: 
                    // itemTotalElement.innerText = `...`; 
                    // If you can't get item_total, you must reload for full update.
                    // For now, let's focus on the quantity.
                }
            }
            
              // ✅ Update CART PAGE total price (if on cart page)
            let totalElement = document.getElementById('cart-total-price');
            if (totalElement) {
                totalElement.innerText = data.cartTotal;
            }

            // ✅ Update CART PAGE item count (if on cart page)
            let cartItemsCount = document.getElementById('cart-items');
            if (cartItemsCount) {
                cartItemsCount.innerText = data.cartItems;
            }
		});
    }
function addCookieItem(productId, action){
    console.log('User not logged in')

    // 1. UPDATE CART OBJECT (Correct)
    if(action == 'add'){
        if(cart[productId] == undefined){
            cart[productId] = {'quantity' : 1}
        }else{
            cart[productId]['quantity'] += 1
        }
    }
    if(action == 'remove'){
        cart[productId]['quantity'] -= 1

        if(cart[productId]['quantity'] <= 0){
            console.log('Remove Item')
            delete cart[productId]
        }
    }
    
    // 2. SET COOKIE (Correct)
    console.log('Cart', cart)
    document.cookie = 'cart=' + JSON.stringify(cart) + ';domain=;path=/'
    // location.reload()
    // 3. ✅ FIX: Update NAV BAR cart count (ID: cart-total)
    let cartTotal = document.getElementById('cart-total');
    if (cartTotal) {
        let totalItems = 0;
        // Loop through all items in the updated cart object
        for (let key in cart) {
            totalItems += cart[key].quantity;
        }
        // Assign the calculated total to the innerText of the cart icon
        cartTotal.innerText = totalItems; 
    }
    // 4. UPDATE CART PAGE ROW QUANTITY (Green Circle)
    let cartRow = document.querySelector(`.cart-row [data-product="${productId}"]`).closest('.cart-row');
    if (cartRow) {
        let newQuantity = cart[productId] ? cart[productId].quantity : 0; 
     // Find the new quantity display element inside that row
        let qtyElement = cartRow.querySelector('.item-quantity-display'); 
        if (qtyElement) {
            qtyElement.innerText = newQuantity;
        }
        
        // 💡 IMPROVEMENT: If quantity hits 0, remove the HTML row immediately
        if (newQuantity <= 0) {
            cartRow.remove(); 
        }
    }
}