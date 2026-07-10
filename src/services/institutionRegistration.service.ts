import api from '@/api/axios';

export type RegistrationData = {
    name: string;
    email: string;
    description: string;
    photos: File[];
};

export async function submitRegistration(data: RegistrationData) {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('email', data.email);
    formData.append('description', data.description);
    data.photos.forEach((file) => {
        formData.append('paragraphPhotos', file);
    });

    const response = await api.post('/institutions/requests', formData);
    return response.data;
}