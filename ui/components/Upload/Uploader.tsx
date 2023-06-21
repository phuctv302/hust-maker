import React, { useState, useRef } from 'react';
import { MdCloudUpload, MdDelete } from 'react-icons/md';
import { AiFillFileImage } from 'react-icons/ai';

import styles from './Uploader.module.css';

interface UploaderProps {
	inputRef: React.RefObject<HTMLInputElement>
}

function Uploader(props: UploaderProps) {

	const [image, setImage] = useState(null);
	const [fileName, setFileName] = useState('No selected file');

	const {inputRef: imageRef} = props;

	const onChangeImage = (e: React.ChangeEvent<HTMLInputElement>) => {
		const files = e.target.files;
		console.log(files);
		files[0] && setFileName(files[0].name);
		if (files[0]) {
			setImage(URL.createObjectURL(files[0]));
		}
	};

	return (
		<>
			<form className={styles.formUploader}
				onClick={() => document.querySelector('.input-field').click()}
			>
				<input
					type='file'
					accept='image/*'
					className='input-field'
					hidden
					onChange={onChangeImage}
					ref={imageRef}
				/>

				{image ? (
					<img src={image} height='100%' alt={fileName} />
				) : (
					<>
						<MdCloudUpload color='#1475cf' size={60} />
						<p>Browse Files to upload</p>
					</>
				)}
			</form>

			<div className={styles.uploadedRow}>
				<AiFillFileImage color='#1475cf' />
				<span className={styles.uploadContent}>
					{fileName} -
					<MdDelete
						style={{cursor: 'pointer'}}
						onClick={() => {
							setFileName('No selected File');
							setImage(null);
							imageRef.current.value = "";
						}}
					/>
				</span>
			</div>
		</>
	);
}

export default Uploader;
