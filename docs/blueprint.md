# **App Name**: ParentWatch

## Core Features:

- Parent Account Management: Secure registration and login for parent users via email and password, with session management and logout functionality.
- Child Profile Management: Create and edit child profiles including name and age group. The system automatically generates a unique ID for each child for device linking.
- Device Linking Interface: Displays the child's unique ID as both text and a scannable QR code to facilitate seamless linking with the child's Android device, retrieving necessary linking data from Firestore.
- Installed App Overview & Control: Provides a real-time list of installed applications on the child's device, with intuitive toggles to block or unblock individual applications.
- Website Blocking Configuration: Allows parents to add and remove specific domain names from a blocklist to prevent the child from accessing designated websites.
- Device Feature Restrictions: Offers controls for specific device functionalities, such as a toggle to restrict or allow access to file manager applications on the child's device.
- Dashboard Overview: Presents a clear summary of all managed child profiles, displaying their current device linking status and key high-level statistics retrieved from Firestore.

## Style Guidelines:

- Primary color: A deep, professional green (#2E7D32) symbolizing protection and responsibility.
- Background color: A soft, heavily desaturated green (#EDF2ED) to provide a calming, unobtrusive canvas.
- Accent color: A bright, lively chartreuse green (#B2CC3D) for highlighting interactive elements and calls to action, providing good contrast.
- Headline and Body font: 'Inter', a clean and modern sans-serif typeface, to ensure readability and a professional dashboard aesthetic.
- Utilize clear, descriptive Material Design-compliant icons throughout the interface to intuitively represent actions and categories.
- Implement a proper app layout featuring a persistent left sidebar for primary navigation and a top app bar for user information and actions like logout, consistent with an enterprise dashboard feel.
- Organize detailed child management pages with tabbed navigation (e.g., Overview, Apps, Websites, Restrictions) to reduce clutter and improve content organization.
- Incorporate subtle UI animations for card hovers, page transitions, and dialog openings to enhance the premium and smooth user experience.