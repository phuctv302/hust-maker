import { useState } from 'react';
import { useCookies } from 'react-cookie';
import { Flex } from 'theme-ui';
import { MdCloud, MdCloudUpload, MdDelete } from 'react-icons/md';
import { AiFillFileImage } from 'react-icons/ai';
import { ToastContainer, toast } from 'react-toastify';

import styles from './Upload.module.css';
import axios from 'axios';

function Upload({images, setImages}) {
	const [cookies] = useCookies(['jwt']);

	return (
		<>
			<form
				className={styles.uploadForm}
				onClick={() => document.querySelector('.input-field').click()}
			>
				<Flex
					sx={{
						alignItems: 'center',
						justifyContent: 'center',
						flexDirection: 'column',
					}}
				>
					<MdCloudUpload size={30} />
					<div>Upload image</div>
				</Flex>
				<input
					type='file'
					accept='image/*'
					className='input-field'
					hidden
					onChange={async ({ target: { files } }) => {
						if (files) {
							const formData = new FormData();
							formData.append('uploadImage', files[0]);

							try {
								const res = await axios.post(
									'http://127.0.0.1:4354/api/v1/imageassets',
									formData,
									{
										headers: {
											Authorization: `Bearer ${cookies.jwt}`,
										},
									}
								);

								if (res.data.status === 'success') {
									toast.success('Upload successfully!');
									setImages([...images, res.data.data.image]);
								}
							} catch (err) {
								toast.error(
									err.response.data.message ||
										'Something went wrong!'
								);
							}
						}
					}}
				/>
			</form>
		</>
	);
}

export default Upload;
