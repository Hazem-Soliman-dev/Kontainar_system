export const openCartModal = async () => {
  if (typeof window !== "undefined") {
    try {
      const bootstrap = await import("bootstrap");
      const modalElements = document.querySelectorAll(".modal.show");
      modalElements.forEach((modal) => {
        const modalInstance = bootstrap.Modal.getInstance(modal);
        if (modalInstance) {
          modalInstance.hide();
        }
      });

      // Close any open offcanvas
      const offcanvasElements = document.querySelectorAll(".offcanvas.show");
      offcanvasElements.forEach((offcanvas) => {
        const offcanvasInstance = bootstrap.Offcanvas.getInstance(offcanvas);
        if (offcanvasInstance) {
          offcanvasInstance.hide();
        }
      });
      
      const cartModalElement = document.getElementById("shoppingCart");
      if (cartModalElement) {
        var myModal = new bootstrap.Modal(cartModalElement, {
          keyboard: false,
        });

        myModal.show();
        cartModalElement.addEventListener("hidden.bs.modal", () => {
          myModal.hide();
        }, { once: true });
      }
    } catch (error) {
      console.error("Bootstrap modal error:", error);
    }
  }
};
