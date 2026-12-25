export function useNotice() {
  const message = useState('store-notice', () => '')
  const notify = (text: string) => {
    message.value = text
  }
  return { message, notify }
}
